from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload, selectinload

from ..database import get_db
from ..deps import exigir_motorista, exigir_passageiro, usuario_atual
from ..models import Corrida, Motorista, PercursoCorrida, SolicitacaoCorrida, StatusCorrida, StatusSolicitacao, Usuario
from ..schemas import SolicitacaoIn, SolicitacaoOut, ViagemIn, ViagemOut
from ..serializers import solicitacao_out, viagem_out
from ..utils import agora, combinar_local_utc, intervalo_do_dia_utc, ja_partiu, normalizar

router = APIRouter(tags=["viagens"])

CARREGAR_VIAGEM = (
    joinedload(Corrida.motorista).joinedload(Motorista.usuario),
    selectinload(Corrida.percurso),
)


@router.get("/trips", response_model=list[ViagemOut])
def listar_viagens(
    origem: Optional[str] = None,
    destino: Optional[str] = None,
    data: Optional[date] = None,
    limite: int = Query(100, ge=1, le=200),
    db: Session = Depends(get_db),
    _: Usuario = Depends(usuario_atual),
) -> list[ViagemOut]:
    """Viagens futuras (abertas ou lotadas). Origem/destino: busca parcial, sem acento e sem maiúsculas."""
    stmt = (
        select(Corrida)
        .options(*CARREGAR_VIAGEM)
        .where(
            Corrida.status.in_([StatusCorrida.ABERTA, StatusCorrida.LOTADA]),
            Corrida.data_horario_saida >= agora(),
        )
        .order_by(Corrida.data_horario_saida, Corrida.id_corrida)
        .limit(limite)
    )
    if origem and normalizar(origem):
        stmt = stmt.where(Corrida.origem_busca.contains(normalizar(origem), autoescape=True))
    if destino and normalizar(destino):
        stmt = stmt.where(Corrida.destino_busca.contains(normalizar(destino), autoescape=True))
    if data:
        ini, fim = intervalo_do_dia_utc(data)
        stmt = stmt.where(Corrida.data_horario_saida >= ini, Corrida.data_horario_saida < fim)
    return [viagem_out(c) for c in db.scalars(stmt)]


@router.get("/trips/{id_viagem}", response_model=ViagemOut)
def obter_viagem(id_viagem: int, db: Session = Depends(get_db), _: Usuario = Depends(usuario_atual)) -> ViagemOut:
    c = db.get(Corrida, id_viagem, options=CARREGAR_VIAGEM)
    if c is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Viagem não encontrada.")
    return viagem_out(c)


@router.post("/trips", response_model=ViagemOut, status_code=status.HTTP_201_CREATED)
def publicar_viagem(body: ViagemIn, db: Session = Depends(get_db), user: Usuario = Depends(exigir_motorista)) -> ViagemOut:
    saida = combinar_local_utc(body.data, body.horario)
    if saida <= agora():
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "A data e o horário precisam estar no futuro.")
    lugares = user.motorista.lugares_veiculo
    if body.vagas > lugares:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Seu veículo tem {lugares} lugares.")

    corrida = Corrida(
        id_motorista=user.motorista.id_motorista,
        origem=body.origem,
        destino=body.destino,
        origem_busca=normalizar(body.origem),
        destino_busca=normalizar(body.destino),
        tempo_estimado_minutos=body.tempo_estimado_minutos,
        valor_corrida=body.preco,
        data_horario_saida=saida,
        vagas_total=body.vagas,
        vagas_disponiveis=body.vagas,
        status=StatusCorrida.ABERTA,
        percurso=[
            PercursoCorrida(ordem_ponto=i, descricao_ponto=p.descricao, lat_long=p.lat_long)
            for i, p in enumerate(body.paradas, start=1)
        ],
    )
    db.add(corrida)
    db.commit()
    corrida = db.get(Corrida, corrida.id_corrida, options=CARREGAR_VIAGEM, populate_existing=True)
    return viagem_out(corrida)


@router.post("/trips/{id_viagem}/requests", response_model=SolicitacaoOut, status_code=status.HTTP_201_CREATED)
def solicitar_vaga(
    id_viagem: int,
    body: SolicitacaoIn,
    db: Session = Depends(get_db),
    user: Usuario = Depends(exigir_passageiro),
) -> SolicitacaoOut:
    c = db.get(Corrida, id_viagem, options=CARREGAR_VIAGEM)
    if c is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Viagem não encontrada.")
    if c.status in (StatusCorrida.CANCELADA, StatusCorrida.CONCLUIDA):
        raise HTTPException(status.HTTP_409_CONFLICT, "Esta viagem não está mais disponível.")
    if ja_partiu(c.data_horario_saida):
        raise HTTPException(status.HTTP_409_CONFLICT, "Esta viagem já partiu.")
    if c.vagas_disponiveis == 0:
        raise HTTPException(status.HTTP_409_CONFLICT, "Viagem lotada.")
    if body.vagas > c.vagas_disponiveis:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Só restam {c.vagas_disponiveis} vaga(s) nesta viagem.")
    if db.scalar(
        select(SolicitacaoCorrida.id_solicitacao).where(
            SolicitacaoCorrida.id_corrida == id_viagem, SolicitacaoCorrida.id_passageiro == user.id_usuario
        )
    ):
        raise HTTPException(status.HTTP_409_CONFLICT, "Você já solicitou vaga nesta viagem.")

    s = SolicitacaoCorrida(
        id_corrida=id_viagem,
        id_passageiro=user.id_usuario,
        vagas=body.vagas,
        ponto_embarque=body.ponto_embarque or None,
        ponto_desembarque=body.ponto_desembarque or None,
        status_solicitacao=StatusSolicitacao.PENDENTE,
    )
    s.corrida, s.passageiro = c, user
    db.add(s)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Você já solicitou vaga nesta viagem.")
    return solicitacao_out(s)
