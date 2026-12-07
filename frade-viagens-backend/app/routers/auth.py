from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Motorista, TipoUsuario, Usuario
from ..schemas import CadastroIn, LoginIn, TokenOut, UsuarioOut
from ..security import criar_token, hash_senha, verificar_senha
from ..serializers import usuario_out

router = APIRouter(prefix="/auth", tags=["autenticação"])


@router.post("/register", response_model=UsuarioOut, status_code=status.HTTP_201_CREATED)
def cadastrar(body: CadastroIn, db: Session = Depends(get_db)) -> UsuarioOut:
    if db.scalar(select(Usuario.id_usuario).where(Usuario.email == body.email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Este e-mail já está cadastrado.")
    if db.scalar(select(Usuario.id_usuario).where(Usuario.cpf == body.cpf)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Este CPF já está cadastrado.")

    user = Usuario(
        nome=body.nome,
        idade=body.idade,
        telefone=body.telefone,
        cpf=body.cpf,
        email=body.email,
        senha_hash=hash_senha(body.senha),
        tipo=body.tipo,
    )
    if body.tipo == TipoUsuario.MOTORISTA and body.veiculo:
        v = body.veiculo
        user.motorista = Motorista(
            modelo_veiculo=v.modelo, cor_veiculo=v.cor, placa_veiculo=v.placa, lugares_veiculo=v.lugares
        )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:  # duas requisições simultâneas com o mesmo e-mail/CPF
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "E-mail ou CPF já cadastrado.")
    return usuario_out(user)


@router.post("/login", response_model=TokenOut)
def entrar(body: LoginIn, db: Session = Depends(get_db)) -> TokenOut:
    user = db.scalar(select(Usuario).options(joinedload(Usuario.motorista)).where(Usuario.email == body.email))
    if not verificar_senha(body.senha, user.senha_hash if user else None):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "E-mail ou senha incorretos.")
    return TokenOut(access_token=criar_token(user.id_usuario))
