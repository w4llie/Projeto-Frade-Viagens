from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import settings
from .routers import auth, requests, trips, users

app = FastAPI(
    title="Frade Viagens API",
    description="Caronas intermunicipais em Itapajé e região. Pagamento somente pessoalmente.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

for r in (auth.router, users.router, trips.router, requests.router):
    app.include_router(r)


_TIPOS_FORA_DO_LIMITE = {"greater_than", "greater_than_equal", "less_than", "less_than_equal", "decimal_max_places"}


def _mensagem(erro: dict) -> str:
    """O front mostra `detail[0].msg`; devolvemos mensagens em português."""
    tipo, campo = erro["type"], ".".join(str(p) for p in erro["loc"] if p not in ("body", "query", "path"))
    if tipo == "value_error":
        return erro["msg"].removeprefix("Value error, ")
    if tipo == "missing":
        return f"Campo obrigatório: {campo}."
    if tipo in ("string_too_short", "string_too_long") or tipo in _TIPOS_FORA_DO_LIMITE:
        return f"Valor fora do permitido em '{campo}'."
    if tipo == "json_invalid":
        return "Corpo da requisição inválido."
    return f"Valor inválido em '{campo}'."


@app.exception_handler(RequestValidationError)
async def erro_de_validacao(_: Request, exc: RequestValidationError) -> JSONResponse:
    detail = [{"loc": list(e["loc"]), "msg": _mensagem(e), "type": e["type"]} for e in exc.errors()]
    return JSONResponse(status_code=422, content={"detail": detail})


@app.get("/health", tags=["infra"])
def health() -> dict[str, str]:
    return {"status": "ok"}
