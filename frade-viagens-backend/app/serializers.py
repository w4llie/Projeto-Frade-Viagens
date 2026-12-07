"""Converte objetos do banco no formato JSON que o front espera."""
from .models import Corrida, Motorista, SolicitacaoCorrida, Usuario
from .schemas import (
    MotoristaResumo,
    ParadaOut,
    PassageiroResumo,
    SolicitacaoOut,
    UsuarioOut,
    VeiculoOut,
    ViagemOut,
)
from .utils import formatar_cpf, formatar_telefone, para_local


def usuario_out(u: Usuario) -> UsuarioOut:
    m = u.motorista
    veiculo = (
        VeiculoOut(modelo=m.modelo_veiculo, cor=m.cor_veiculo, placa=m.placa_veiculo, lugares=m.lugares_veiculo)
        if m
        else None
    )
    return UsuarioOut(
        id=u.id_usuario,
        nome=u.nome,
        email=u.email,
        telefone=formatar_telefone(u.telefone),
        cpf=formatar_cpf(u.cpf),
        tipo=u.tipo,
        veiculo=veiculo,
    )


def motorista_resumo(m: Motorista) -> MotoristaResumo:
    return MotoristaResumo(
        id=m.id_motorista,
        nome=m.usuario.nome,
        avaliacao=None,
        veiculo=" • ".join(p for p in (m.modelo_veiculo, m.cor_veiculo) if p),
    )


def viagem_out(c: Corrida) -> ViagemOut:
    saida = para_local(c.data_horario_saida)
    return ViagemOut(
        id=c.id_corrida,
        origem=c.origem,
        destino=c.destino,
        data=saida.date(),
        horario=saida.strftime("%H:%M"),
        preco=float(c.valor_corrida),
        vagas=c.vagas_disponiveis,
        motorista=motorista_resumo(c.motorista),
        paradas=[ParadaOut(ordem=p.ordem_ponto, descricao=p.descricao_ponto, lat_long=p.lat_long) for p in c.percurso],
    )


def solicitacao_out(s: SolicitacaoCorrida) -> SolicitacaoOut:
    return SolicitacaoOut(
        id=s.id_solicitacao,
        status=s.status_solicitacao,
        vagas=s.vagas,
        viagem=viagem_out(s.corrida),
        passageiro=PassageiroResumo(id=s.passageiro.id_usuario, nome=s.passageiro.nome, idade=s.passageiro.idade),
    )
