from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload, selectinload

from ..database import get_db
from ..deps import exigir_motorista, exigir_passageiro
from ..models import Corrida, Motorista, SolicitacaoCorrida, StatusCorrida, StatusSolicitacao, Usuario
from ..schemas import RespostaIn, SolicitacaoOut
from ..serializers import solicitacao_out
from ..utils import ja_partiu

router = APIRouter(tags=["solicitações"])

CARREGAR_SOLICITACAO = (
    joinedload(SolicitacaoCorrida.passageiro),
    joinedload(SolicitacaoCorrida.corrida).joinedload(Corrida.motorista).joinedload(Motorista.usuario),
    joinedload(SolicitacaoCorrida.corrida).selectinload(Corrida.percurso),
)


@router.get("/me/requests", response_model=list[SolicitacaoOut])
def minhas_solicitacoes(
    db: Session = Depends(get_db), user: Usuario = Depends(exigir_passageiro)
) -> list[SolicitacaoOut]:
    """Passageiro: solicitações que ele fez, da mais recente para a mais antiga."""
    stmt = (
        select(SolicitacaoCorrida)
        .options(*CARREGAR_SOLICITACAO)
        .where(SolicitacaoCorrida.id_passageiro == user.id_usuario)
        .order_by(SolicitacaoCorrida.data_solicitacao.desc(), SolicitacaoCorrida.id_solicitacao.desc())
    )
    return [solicitacao_out(s) for s in db.scalars(stmt)]


@router.get("/requests/received", response_model=list[SolicitacaoOut])
def solicitacoes_recebidas(
    db: Session = Depends(get_db), user: Usuario = Depends(exigir_motorista)
) -> list[SolicitacaoOut]:
    """Motorista: solicitações nas viagens dele, agrupáveis por viagem (ordenadas pela saída)."""
    stmt = (
        select(SolicitacaoCorrida)
        .join(Corrida, SolicitacaoCorrida.id_corrida == Corrida.id_corrida)
        .options(*CARREGAR_SOLICITACAO)
        .where(Corrida.id_motorista == user.motorista.id_motorista)
        .order_by(Corrida.data_horario_saida, Corrida.id_corrida, SolicitacaoCorrida.id_solicitacao)
    )
    return [solicitacao_out(s) for s in db.scalars(stmt)]


@router.patch("/requests/{id_solicitacao}", response_model=SolicitacaoOut)
def responder_solicitacao(
    id_solicitacao: int,
    body: RespostaIn,
    db: Session = Depends(get_db),
    user: Usuario = Depends(exigir_motorista),
) -> SolicitacaoOut:
    s = db.get(SolicitacaoCorrida, id_solicitacao)
    # 404 (e não 403) para solicitações de outros motoristas: não revela que elas existem.
    if s is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Solicitação não encontrada.")

    # Trava a linha da viagem: duas respostas simultâneas não conseguem aceitar além das vagas.
    c = db.execute(
        select(Corrida).where(Corrida.id_corrida == s.id_corrida).with_for_update().execution_options(populate_existing=True)
    ).scalar_one()
    if c.id_motorista != user.motorista.id_motorista:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Solicitação não encontrada.")
    db.refresh(s)  # relê o status depois de obter a trava

    if s.status_solicitacao != StatusSolicitacao.PENDENTE:
        raise HTTPException(status.HTTP_409_CONFLICT, "Esta solicitação já foi respondida.")

    if body.status == StatusSolicitacao.ACEITA:
        if c.status in (StatusCorrida.CANCELADA, StatusCorrida.CONCLUIDA):
            raise HTTPException(status.HTTP_409_CONFLICT, "Esta viagem não está mais disponível.")
        if ja_partiu(c.data_horario_saida):
            raise HTTPException(status.HTTP_409_CONFLICT, "Esta viagem já partiu.")
        if c.vagas_disponiveis < s.vagas:
            raise HTTPException(status.HTTP_409_CONFLICT, "Não há vagas suficientes para aceitar este passageiro.")
        c.vagas_disponiveis -= s.vagas
        if c.vagas_disponiveis == 0:
            c.status = StatusCorrida.LOTADA
    s.status_solicitacao = body.status
    db.commit()

    s = db.scalar(
        select(SolicitacaoCorrida)
        .options(*CARREGAR_SOLICITACAO)
        .where(SolicitacaoCorrida.id_solicitacao == id_solicitacao)
        .execution_options(populate_existing=True)
    )
    return solicitacao_out(s)
