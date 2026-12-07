from fastapi import APIRouter, Depends

from ..deps import usuario_atual
from ..models import Usuario
from ..schemas import UsuarioOut
from ..serializers import usuario_out

router = APIRouter(prefix="/users", tags=["usuários"])


@router.get("/me", response_model=UsuarioOut)
def eu(user: Usuario = Depends(usuario_atual)) -> UsuarioOut:
    return usuario_out(user)
