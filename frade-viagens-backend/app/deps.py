from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session, joinedload

from .database import get_db
from .models import TipoUsuario, Usuario
from .security import id_do_token

bearer = HTTPBearer(auto_error=False)


def usuario_atual(
    cred: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> Usuario:
    nao_autenticado = HTTPException(
        status.HTTP_401_UNAUTHORIZED, "Sessão expirada. Entre novamente.", headers={"WWW-Authenticate": "Bearer"}
    )
    if cred is None:
        raise nao_autenticado
    id_usuario = id_do_token(cred.credentials)
    if id_usuario is None:
        raise nao_autenticado
    user = db.get(Usuario, id_usuario, options=[joinedload(Usuario.motorista)])
    if user is None:
        raise nao_autenticado
    return user


def exigir_motorista(user: Usuario = Depends(usuario_atual)) -> Usuario:
    if user.tipo != TipoUsuario.MOTORISTA or user.motorista is None:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Apenas motoristas podem fazer isso.")
    return user


def exigir_passageiro(user: Usuario = Depends(usuario_atual)) -> Usuario:
    if user.tipo != TipoUsuario.PASSAGEIRO:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Entre como passageiro para solicitar vagas.")
    return user

