import re
from datetime import date, time
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .config import settings
from .models import StatusSolicitacao, TipoUsuario
from .utils import cpf_valido, normalizar, so_digitos

PLACA_RE = re.compile(r"^[A-Z]{3}\d[A-Z0-9]\d{2}$")  # ABC1234 (antiga) e ABC1D23 (Mercosul)
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class EntradaBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")


# ======================= entrada =======================
class VeiculoIn(EntradaBase):
    modelo: str = Field(min_length=2, max_length=80)
    cor: Optional[str] = Field(default=None, max_length=30)
    placa: str
    lugares: int = Field(ge=1, le=8)

    @field_validator("cor")
    @classmethod
    def _cor_vazia(cls, v: Optional[str]) -> Optional[str]:
        return v or None

    @field_validator("placa")
    @classmethod
    def _placa(cls, v: str) -> str:
        placa = re.sub(r"[^A-Za-z0-9]", "", v).upper()
        if not PLACA_RE.match(placa):
            raise ValueError("Placa inválida. Use o formato ABC1D23 ou ABC1234.")
        return placa


class CadastroIn(EntradaBase):
    nome: str = Field(min_length=3, max_length=120)
    cpf: str
    email: str = Field(max_length=254)
    telefone: str
    senha: str = Field(min_length=6)
    tipo: TipoUsuario
    idade: Optional[int] = Field(default=None, ge=0, le=120)
    veiculo: Optional[VeiculoIn] = None

    @field_validator("cpf")
    @classmethod
    def _cpf(cls, v: str) -> str:
        d = so_digitos(v)
        if len(d) != 11 or (settings.validar_cpf and not cpf_valido(d)):
            raise ValueError("CPF inválido.")
        return d

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        v = v.lower()
        if not EMAIL_RE.match(v):
            raise ValueError("E-mail inválido.")
        return v

    @field_validator("telefone")
    @classmethod
    def _telefone(cls, v: str) -> str:
        d = so_digitos(v)
        if len(d) not in (10, 11):
            raise ValueError("Telefone inválido. Informe DDD + número.")
        return d

    @field_validator("senha")
    @classmethod
    def _senha(cls, v: str) -> str:
        if len(v.encode()) > 72:  # limite do bcrypt
            raise ValueError("A senha é muito longa (máximo de 72 bytes).")
        return v

    @model_validator(mode="after")
    def _veiculo_do_motorista(self) -> "CadastroIn":
        if self.tipo == TipoUsuario.MOTORISTA and self.veiculo is None:
            raise ValueError("Motoristas precisam informar os dados do veículo.")
        if self.tipo == TipoUsuario.PASSAGEIRO:
            self.veiculo = None
        return self


class LoginIn(EntradaBase):
    email: str
    senha: str

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        return v.lower()


class ParadaIn(EntradaBase):
    descricao: str = Field(min_length=2, max_length=120)
    lat_long: Optional[str] = Field(default=None, max_length=50)


class ViagemIn(EntradaBase):
    origem: str = Field(min_length=2, max_length=100)
    destino: str = Field(min_length=2, max_length=100)
    data: date
    horario: time
    preco: Decimal = Field(gt=0, le=Decimal("9999.99"), decimal_places=2)
    vagas: int = Field(ge=1, le=8)
    tempo_estimado_minutos: Optional[int] = Field(default=None, ge=1, le=1440)
    paradas: list[ParadaIn] = Field(default_factory=list, max_length=10)

    @model_validator(mode="after")
    def _origem_diferente_do_destino(self) -> "ViagemIn":
        if normalizar(self.origem) == normalizar(self.destino):
            raise ValueError("Origem e destino não podem ser iguais.")
        return self


class SolicitacaoIn(EntradaBase):
    vagas: int = Field(default=1, ge=1, le=8)
    ponto_embarque: Optional[str] = Field(default=None, max_length=120)
    ponto_desembarque: Optional[str] = Field(default=None, max_length=120)


class RespostaIn(EntradaBase):
    status: StatusSolicitacao

    @field_validator("status")
    @classmethod
    def _so_aceita_ou_recusa(cls, v: StatusSolicitacao) -> StatusSolicitacao:
        if v == StatusSolicitacao.PENDENTE:
            raise ValueError("O status deve ser 'aceita' ou 'recusada'.")
        return v


# ======================= saída (formato que o front espera: src/lib/types.ts) =======================
class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class VeiculoOut(BaseModel):
    modelo: str
    cor: Optional[str] = None
    placa: str
    lugares: int


class UsuarioOut(BaseModel):
    id: int
    nome: str
    email: str
    telefone: str
    cpf: str
    tipo: TipoUsuario
    veiculo: Optional[VeiculoOut] = None


class MotoristaResumo(BaseModel):
    id: int
    nome: str
    avaliacao: Optional[float] = None  # ainda não há avaliações; o front mostra "Novo"
    veiculo: str  # ex.: "Fiat Argo • Prata"


class ParadaOut(BaseModel):
    ordem: int
    descricao: str
    lat_long: Optional[str] = None


class ViagemOut(BaseModel):
    id: int
    origem: str
    destino: str
    data: date
    horario: str  # HH:MM
    preco: float
    vagas: int
    motorista: MotoristaResumo
    paradas: list[ParadaOut] = []


class PassageiroResumo(BaseModel):
    id: int
    nome: str
    idade: Optional[int] = None


class SolicitacaoOut(BaseModel):
    id: int
    status: StatusSolicitacao
    vagas: int
    viagem: ViagemOut
    passageiro: PassageiroResumo
