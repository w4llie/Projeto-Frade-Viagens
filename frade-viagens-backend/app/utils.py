import re
import unicodedata
from datetime import date, datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo

from .config import settings

TZ_LOCAL = ZoneInfo(settings.timezone)


def normalizar(texto: str) -> str:
    """'  Itapajé ' -> 'itapaje' (sem acento, minúsculo, espaços únicos). Usado nas buscas."""
    sem_acento = "".join(c for c in unicodedata.normalize("NFKD", texto) if not unicodedata.combining(c))
    return " ".join(sem_acento.casefold().split())


def so_digitos(s: str) -> str:
    return re.sub(r"\D", "", s)


def cpf_valido(cpf: str) -> bool:
    d = so_digitos(cpf)
    if len(d) != 11 or d == d[0] * 11:
        return False
    for n in (9, 10):
        soma = sum(int(d[i]) * (n + 1 - i) for i in range(n))
        if (soma * 10 % 11) % 10 != int(d[n]):
            return False
    return True


def formatar_cpf(d: str) -> str:
    return f"{d[:3]}.{d[3:6]}.{d[6:9]}-{d[9:]}" if len(d) == 11 else d


def formatar_telefone(d: str) -> str:
    if len(d) == 11:
        return f"({d[:2]}) {d[2:7]}-{d[7:]}"
    if len(d) == 10:
        return f"({d[:2]}) {d[2:6]}-{d[6:]}"
    return d


def agora() -> datetime:
    return datetime.now(timezone.utc)


def em_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def para_local(dt: datetime) -> datetime:
    return em_utc(dt).astimezone(TZ_LOCAL)


def ja_partiu(dt: datetime) -> bool:
    return em_utc(dt) <= agora()


def combinar_local_utc(d: date, h: time) -> datetime:
    """Data + hora digitadas pelo usuário (horário local) -> datetime UTC."""
    return datetime.combine(d, h.replace(tzinfo=None), tzinfo=TZ_LOCAL).astimezone(timezone.utc)


def intervalo_do_dia_utc(d: date) -> tuple[datetime, datetime]:
    ini = datetime.combine(d, time.min, tzinfo=TZ_LOCAL)
    return ini.astimezone(timezone.utc), (ini + timedelta(days=1)).astimezone(timezone.utc)
