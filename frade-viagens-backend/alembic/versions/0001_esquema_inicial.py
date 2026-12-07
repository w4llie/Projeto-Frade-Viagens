"""esquema inicial

Revision ID: 0001
Revises:
Create Date: 2026-12-06
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _enum(nome: str, *valores: str) -> sa.Enum:
    return sa.Enum(*valores, name=nome, native_enum=False, create_constraint=True, length=20)


def upgrade() -> None:
    op.create_table(
        "usuarios",
        sa.Column("id_usuario", sa.Integer(), primary_key=True),
        sa.Column("nome", sa.String(120), nullable=False),
        sa.Column("idade", sa.Integer()),
        sa.Column("telefone", sa.String(20), nullable=False),
        sa.Column("cpf", sa.String(11), nullable=False),
        sa.Column("email", sa.String(254), nullable=False),
        sa.Column("localidade", sa.String(100)),
        sa.Column("senha_hash", sa.String(100), nullable=False),
        sa.Column("tipo", _enum("tipo_usuario", "passageiro", "motorista"), nullable=False),
        sa.Column("criado_em", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint("cpf", name="uq_usuarios_cpf"),
        sa.UniqueConstraint("email", name="uq_usuarios_email"),
    )

    op.create_table(
        "motoristas",
        sa.Column("id_motorista", sa.Integer(), primary_key=True),
        sa.Column(
            "id_usuario",
            sa.Integer(),
            sa.ForeignKey("usuarios.id_usuario", ondelete="CASCADE", name="fk_motoristas_id_usuario"),
            nullable=False,
        ),
        sa.Column("modelo_veiculo", sa.String(80), nullable=False),
        sa.Column("cor_veiculo", sa.String(30)),
        sa.Column("placa_veiculo", sa.String(7), nullable=False),
        sa.Column("lugares_veiculo", sa.Integer(), nullable=False),
        sa.Column("tipo_veiculo", _enum("tipo_veiculo", "carro", "van", "micro_onibus", "outro")),
        sa.Column("localidade_atuacao", sa.String(100)),
        sa.Column("horario_inicio_atuacao", sa.Time()),
        sa.Column("horario_fim_atuacao", sa.Time()),
        sa.Column("criado_em", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint("id_usuario", name="uq_motoristas_id_usuario"),
        sa.CheckConstraint("lugares_veiculo BETWEEN 1 AND 8", name="ck_motoristas_lugares"),
    )

    op.create_table(
        "corridas",
        sa.Column("id_corrida", sa.Integer(), primary_key=True),
        sa.Column(
            "id_motorista",
            sa.Integer(),
            sa.ForeignKey("motoristas.id_motorista", name="fk_corridas_id_motorista"),
            nullable=False,
        ),
        sa.Column("origem", sa.String(100), nullable=False),
        sa.Column("destino", sa.String(100), nullable=False),
        sa.Column("origem_busca", sa.String(100), nullable=False),
        sa.Column("destino_busca", sa.String(100), nullable=False),
        sa.Column("tempo_estimado_minutos", sa.Integer()),
        sa.Column("valor_corrida", sa.Numeric(10, 2), nullable=False),
        sa.Column("data_horario_saida", sa.DateTime(timezone=True), nullable=False),
        sa.Column("vagas_total", sa.Integer(), nullable=False),
        sa.Column("vagas_disponiveis", sa.Integer(), nullable=False),
        sa.Column(
            "status",
            _enum("status_corrida", "aberta", "lotada", "cancelada", "concluida"),
            nullable=False,
        ),
        sa.Column("criado_em", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("valor_corrida > 0", name="ck_corridas_valor"),
        sa.CheckConstraint("vagas_total >= 1", name="ck_corridas_vagas_total"),
        sa.CheckConstraint("vagas_disponiveis BETWEEN 0 AND vagas_total", name="ck_corridas_vagas_disponiveis"),
    )
    op.create_index("ix_corridas_data_horario_saida", "corridas", ["data_horario_saida"])
    op.create_index("ix_corridas_id_motorista", "corridas", ["id_motorista"])
    op.create_index("ix_corridas_origem_busca", "corridas", ["origem_busca"])
    op.create_index("ix_corridas_destino_busca", "corridas", ["destino_busca"])

    op.create_table(
        "solicitacoes_corrida",
        sa.Column("id_solicitacao", sa.Integer(), primary_key=True),
        sa.Column(
            "id_corrida",
            sa.Integer(),
            sa.ForeignKey("corridas.id_corrida", ondelete="CASCADE", name="fk_solicitacoes_id_corrida"),
            nullable=False,
        ),
        sa.Column(
            "id_passageiro",
            sa.Integer(),
            sa.ForeignKey("usuarios.id_usuario", name="fk_solicitacoes_id_passageiro"),
            nullable=False,
        ),
        sa.Column("vagas", sa.Integer(), server_default="1", nullable=False),
        sa.Column("ponto_embarque", sa.String(120)),
        sa.Column("ponto_desembarque", sa.String(120)),
        sa.Column(
            "status_solicitacao",
            _enum("status_solicitacao", "pendente", "aceita", "recusada"),
            nullable=False,
        ),
        sa.Column("data_solicitacao", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint("id_corrida", "id_passageiro", name="uq_solicitacoes_corrida_passageiro"),
        sa.CheckConstraint("vagas >= 1", name="ck_solicitacoes_vagas"),
    )
    op.create_index("ix_solicitacoes_id_corrida", "solicitacoes_corrida", ["id_corrida"])
    op.create_index("ix_solicitacoes_id_passageiro", "solicitacoes_corrida", ["id_passageiro"])

    op.create_table(
        "percurso_corrida",
        sa.Column("id_percurso", sa.Integer(), primary_key=True),
        sa.Column(
            "id_corrida",
            sa.Integer(),
            sa.ForeignKey("corridas.id_corrida", ondelete="CASCADE", name="fk_percurso_id_corrida"),
            nullable=False,
        ),
        sa.Column("ordem_ponto", sa.Integer(), nullable=False),
        sa.Column("descricao_ponto", sa.String(120), nullable=False),
        sa.Column("lat_long", sa.String(50)),
        sa.UniqueConstraint("id_corrida", "ordem_ponto", name="uq_percurso_corrida_ordem"),
    )


def downgrade() -> None:
    op.drop_table("percurso_corrida")
    op.drop_index("ix_solicitacoes_id_passageiro", table_name="solicitacoes_corrida")
    op.drop_index("ix_solicitacoes_id_corrida", table_name="solicitacoes_corrida")
    op.drop_table("solicitacoes_corrida")
    op.drop_index("ix_corridas_destino_busca", table_name="corridas")
    op.drop_index("ix_corridas_origem_busca", table_name="corridas")
    op.drop_index("ix_corridas_id_motorista", table_name="corridas")
    op.drop_index("ix_corridas_data_horario_saida", table_name="corridas")
    op.drop_table("corridas")
    op.drop_table("motoristas")
    op.drop_table("usuarios")
