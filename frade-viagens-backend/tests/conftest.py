import os

os.environ["DATABASE_URL"] = "sqlite://"
os.environ["VALIDAR_CPF"] = "true"

from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.utils import TZ_LOCAL


@pytest.fixture()
def client():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Sessao = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

    def _db():
        with Sessao() as db:
            yield db

    app.dependency_overrides[get_db] = _db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def cpf_valido_n(n: int) -> str:
    base = [int(x) for x in f"{n:09d}"]
    for tam in (9, 10):
        soma = sum(base[i] * (tam + 1 - i) for i in range(tam))
        base.append((soma * 10 % 11) % 10)
    return "".join(map(str, base))


def cadastrar(client, n: int, tipo="passageiro", **extra) -> dict:
    """Cria a conta e devolve {'headers': {...}, 'user': {...}}."""
    payload = {
        "nome": f"Pessoa Número {n}",
        "cpf": cpf_valido_n(100_000 + n),
        "email": f"pessoa{n}@exemplo.com",
        "telefone": "(85) 99999-8888",
        "senha": "segredo123",
        "tipo": tipo,
        **extra,
    }
    if tipo == "motorista" and "veiculo" not in payload:
        payload["veiculo"] = {"modelo": "Fiat Argo", "cor": "Prata", "placa": "ABC1D23", "lugares": 3}
    r = client.post("/auth/register", json=payload)
    assert r.status_code == 201, r.text
    t = client.post("/auth/login", json={"email": payload["email"], "senha": payload["senha"]})
    assert t.status_code == 200, t.text
    return {"headers": {"Authorization": f"Bearer {t.json()['access_token']}"}, "user": r.json(), "payload": payload}


def data_futura(dias=3) -> str:
    return (datetime.now(TZ_LOCAL) + timedelta(days=dias)).date().isoformat()


def nova_viagem(client, motorista, **extra) -> dict:
    body = {"origem": "Itapajé", "destino": "Fortaleza", "data": data_futura(), "horario": "07:30", "preco": 25, "vagas": 2, **extra}
    r = client.post("/trips", json=body, headers=motorista["headers"])
    assert r.status_code == 201, r.text
    return r.json()
