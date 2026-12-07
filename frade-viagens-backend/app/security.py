from datetime import timedelta
from typing import Optional

import bcrypt
import jwt

from .config import settings
from .utils import agora

ALGORITMO = "HS256"
_HASH_FALSO = bcrypt.hashpw(b"senha-falsa", bcrypt.gensalt()).decode()


def hash_senha(senha: str) -> str:
    return bcrypt.hashpw(senha.encode(), bcrypt.gensalt()).decode()


def verificar_senha(senha: str, hash_: Optional[str]) -> bool:
    alvo = hash_ or _HASH_FALSO
    try:
        ok = bcrypt.checkpw(senha.encode()[:72], alvo.encode())
    except ValueError:
        return False
    return ok and hash_ is not None


def criar_token(id_usuario: int) -> str:
    agora_ = agora()
    payload = {
        "sub": str(id_usuario),
        "iat": agora_,
        "exp": agora_ + timedelta(minutes=settings.access_token_expire_minutes),
    }
    return jwt.encode(payload, settings.secret_key, algorithm=ALGORITMO)


def id_do_token(token: str) -> Optional[int]:
    try:
        dados = jwt.decode(token, settings.secret_key, algorithms=[ALGORITMO], options={"require": ["exp", "sub"]})
        return int(dados["sub"])
    except (jwt.PyJWTError, ValueError):
        return None
