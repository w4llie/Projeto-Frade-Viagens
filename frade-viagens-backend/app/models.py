import enum
from datetime import datetime, time
from decimal import Decimal
from typing import Optional

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Time,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class TipoUsuario(str, enum.Enum):
    PASSAGEIRO = "passageiro"
    MOTORISTA = "motorista"


class TipoVeiculo(str, enum.Enum):
    CARRO = "carro"
    VAN = "van"
    MICRO_ONIBUS = "micro_onibus"
    OUTRO = "outro"


class StatusCorrida(str, enum.Enum):
    ABERTA = "aberta"
    LOTADA = "lotada"
    CANCELADA = "cancelada"  
    CONCLUIDA = "concluida"


class StatusSolicitacao(str, enum.Enum):
    PENDENTE = "pendente"
    ACEITA = "aceita"
    RECUSADA = "recusada"


def _enum(cls: type[enum.Enum], name: str) -> Enum:
    return Enum(
        cls,
        name=name,
        native_enum=False,
        create_constraint=True,
        length=20,
        values_callable=lambda e: [m.value for m in e],
    )


class Usuario(Base):
    __tablename__ = "usuarios"
    __table_args__ = (
        UniqueConstraint("cpf", name="uq_usuarios_cpf"),
        UniqueConstraint("email", name="uq_usuarios_email"),
    )

    id_usuario: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(120))
    idade: Mapped[Optional[int]] = mapped_column(Integer)
    telefone: Mapped[str] = mapped_column(String(20))  # só dígitos
    cpf: Mapped[str] = mapped_column(String(11))  # só dígitos
    email: Mapped[str] = mapped_column(String(254))  # minúsculo
    localidade: Mapped[Optional[str]] = mapped_column(String(100))
    senha_hash: Mapped[str] = mapped_column(String(100))
    tipo: Mapped[TipoUsuario] = mapped_column(_enum(TipoUsuario, "tipo_usuario"))
    criado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    motorista: Mapped[Optional["Motorista"]] = relationship(back_populates="usuario", uselist=False)


class Motorista(Base):
    __tablename__ = "motoristas"
    __table_args__ = (
        UniqueConstraint("id_usuario", name="uq_motoristas_id_usuario"),
        CheckConstraint("lugares_veiculo BETWEEN 1 AND 8", name="ck_motoristas_lugares"),
    )

    id_motorista: Mapped[int] = mapped_column(primary_key=True)
    id_usuario: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id_usuario", ondelete="CASCADE", name="fk_motoristas_id_usuario")
    )
    modelo_veiculo: Mapped[str] = mapped_column(String(80))
    cor_veiculo: Mapped[Optional[str]] = mapped_column(String(30))
    placa_veiculo: Mapped[str] = mapped_column(String(7))
    lugares_veiculo: Mapped[int] = mapped_column(Integer)
    tipo_veiculo: Mapped[Optional[TipoVeiculo]] = mapped_column(_enum(TipoVeiculo, "tipo_veiculo"))
    localidade_atuacao: Mapped[Optional[str]] = mapped_column(String(100))
    horario_inicio_atuacao: Mapped[Optional[time]] = mapped_column(Time)
    horario_fim_atuacao: Mapped[Optional[time]] = mapped_column(Time)
    criado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    usuario: Mapped["Usuario"] = relationship(back_populates="motorista")
    corridas: Mapped[list["Corrida"]] = relationship(back_populates="motorista")


class Corrida(Base):
    __tablename__ = "corridas"
    __table_args__ = (
        CheckConstraint("valor_corrida > 0", name="ck_corridas_valor"),
        CheckConstraint("vagas_total >= 1", name="ck_corridas_vagas_total"),
        CheckConstraint("vagas_disponiveis BETWEEN 0 AND vagas_total", name="ck_corridas_vagas_disponiveis"),
        Index("ix_corridas_data_horario_saida", "data_horario_saida"),
        Index("ix_corridas_id_motorista", "id_motorista"),
        Index("ix_corridas_origem_busca", "origem_busca"),
        Index("ix_corridas_destino_busca", "destino_busca"),
    )

    id_corrida: Mapped[int] = mapped_column(primary_key=True)
    id_motorista: Mapped[int] = mapped_column(
        ForeignKey("motoristas.id_motorista", name="fk_corridas_id_motorista")
    )
    origem: Mapped[str] = mapped_column(String(100))
    destino: Mapped[str] = mapped_column(String(100))
    origem_busca: Mapped[str] = mapped_column(String(100))
    destino_busca: Mapped[str] = mapped_column(String(100))
    tempo_estimado_minutos: Mapped[Optional[int]] = mapped_column(Integer)
    valor_corrida: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    data_horario_saida: Mapped[datetime] = mapped_column(DateTime(timezone=True))  # guardado em UTC
    vagas_total: Mapped[int] = mapped_column(Integer)
    vagas_disponiveis: Mapped[int] = mapped_column(Integer)
    status: Mapped[StatusCorrida] = mapped_column(
        _enum(StatusCorrida, "status_corrida"), default=StatusCorrida.ABERTA
    )
    criado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    motorista: Mapped["Motorista"] = relationship(back_populates="corridas")
    percurso: Mapped[list["PercursoCorrida"]] = relationship(
        back_populates="corrida", order_by="PercursoCorrida.ordem_ponto", cascade="all, delete-orphan"
    )
    solicitacoes: Mapped[list["SolicitacaoCorrida"]] = relationship(back_populates="corrida")


class SolicitacaoCorrida(Base):
    __tablename__ = "solicitacoes_corrida"
    __table_args__ = (
        UniqueConstraint("id_corrida", "id_passageiro", name="uq_solicitacoes_corrida_passageiro"),
        CheckConstraint("vagas >= 1", name="ck_solicitacoes_vagas"),
        Index("ix_solicitacoes_id_corrida", "id_corrida"),
        Index("ix_solicitacoes_id_passageiro", "id_passageiro"),
    )

    id_solicitacao: Mapped[int] = mapped_column(primary_key=True)
    id_corrida: Mapped[int] = mapped_column(
        ForeignKey("corridas.id_corrida", ondelete="CASCADE", name="fk_solicitacoes_id_corrida")
    )
    id_passageiro: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id_usuario", name="fk_solicitacoes_id_passageiro")
    )
    vagas: Mapped[int] = mapped_column(Integer, default=1, server_default="1")
    ponto_embarque: Mapped[Optional[str]] = mapped_column(String(120))
    ponto_desembarque: Mapped[Optional[str]] = mapped_column(String(120))
    status_solicitacao: Mapped[StatusSolicitacao] = mapped_column(
        _enum(StatusSolicitacao, "status_solicitacao"), default=StatusSolicitacao.PENDENTE
    )
    data_solicitacao: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    corrida: Mapped["Corrida"] = relationship(back_populates="solicitacoes")
    passageiro: Mapped["Usuario"] = relationship()


class PercursoCorrida(Base):
    __tablename__ = "percurso_corrida"
    __table_args__ = (UniqueConstraint("id_corrida", "ordem_ponto", name="uq_percurso_corrida_ordem"),)

    id_percurso: Mapped[int] = mapped_column(primary_key=True)
    id_corrida: Mapped[int] = mapped_column(
        ForeignKey("corridas.id_corrida", ondelete="CASCADE", name="fk_percurso_id_corrida")
    )
    ordem_ponto: Mapped[int] = mapped_column(Integer)
    descricao_ponto: Mapped[str] = mapped_column(String(120))
    lat_long: Mapped[Optional[str]] = mapped_column(String(50))

    corrida: Mapped["Corrida"] = relationship(back_populates="percurso")
