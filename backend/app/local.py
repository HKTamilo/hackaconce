"""Capa 2: modelo local via Ollama. Nada de lo que pasa por aqui sale del computador."""
import ipaddress
import json
import os
from urllib.parse import urlparse

import httpx

from .modelos import Turno


class LocalNoDisponible(Exception):
    pass


def modelo() -> str:
    return os.getenv("OLLAMA_MODELO", "qwen2.5:7b")


def _url() -> str:
    """Solo acepta este mismo equipo: si apuntara a otro host, «100 % local» seria mentira."""
    url = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
    host = urlparse(url).hostname or ""
    try:
        propio = ipaddress.ip_address(host).is_loopback
    except ValueError:
        propio = host == "localhost"
    if not propio:
        raise LocalNoDisponible("OLLAMA_URL debe apuntar a este mismo computador")
    if "cloud" in modelo().lower():
        raise LocalNoDisponible("OLLAMA_MODELO no puede ser un modelo en la nube")
    return url


async def _chat(cuerpo: dict, espera: float) -> str:
    url = _url()
    try:
        # trust_env=False: ignora proxies del sistema, que sacarian el texto del equipo.
        async with httpx.AsyncClient(timeout=httpx.Timeout(espera, connect=2), trust_env=False) as c:
            r = await c.post(f"{url}/api/chat", json={
                "model": modelo(), "stream": False, "keep_alive": -1, **cuerpo,
            })
    except httpx.ConnectError as e:
        raise LocalNoDisponible("Ollama no está corriendo") from e
    except httpx.TimeoutException as e:
        raise LocalNoDisponible("el modelo local tardó demasiado") from e
    except httpx.HTTPError as e:
        raise LocalNoDisponible("falló la conexión con Ollama") from e
    if r.status_code == 404:
        raise LocalNoDisponible(f"falta descargar el modelo {modelo()}")
    if r.status_code != 200:
        raise LocalNoDisponible(f"Ollama respondió con error {r.status_code}")
    try:
        return r.json()["message"]["content"]
    except (ValueError, KeyError, TypeError) as e:
        raise LocalNoDisponible("Ollama devolvió una respuesta inesperada") from e


async def estado() -> tuple[bool, str]:
    """Dice si el modelo local esta listo, sin cargarlo."""
    try:
        url = _url()
        async with httpx.AsyncClient(timeout=2, trust_env=False) as c:
            r = await c.get(f"{url}/api/tags")
        nombres = {m["name"] for m in r.json()["models"]}
    except LocalNoDisponible as e:
        return False, str(e)
    except (httpx.HTTPError, ValueError, KeyError, TypeError):
        return False, "Ollama no está corriendo"
    if modelo() not in nombres and f"{modelo()}:latest" not in nombres:
        return False, f"falta descargar el modelo {modelo()}"
    return True, "listo"


async def json_estructurado(sistema: str, usuario: str, esquema: dict) -> dict:
    contenido = await _chat({
        "messages": [{"role": "system", "content": sistema}, {"role": "user", "content": usuario}],
        "format": esquema,
        "options": {"temperature": 0, "num_predict": 1200, "num_ctx": 8192},
    }, espera=60)
    try:
        datos = json.loads(contenido)
    except ValueError as e:
        raise LocalNoDisponible("el modelo local devolvió un JSON incompleto") from e
    if not isinstance(datos, dict):
        raise LocalNoDisponible("el modelo local devolvió un JSON inesperado")
    return datos


SISTEMA_OFFLINE = """Eres un asistente de orientación en salud que funciona sin internet, en el computador de la persona.
Responde en español de Chile, claro y breve. Puedes explicar términos y exámenes en lenguaje simple y
sugerir preguntas para llevar al médico. No diagnostiques, no indiques ni cambies dosis ni tratamientos.
Si describe síntomas graves, dile que llame al 131 (SAMU) o vaya a urgencias. Si no sabes algo, dilo."""


async def responder(mensajes: list[Turno]) -> str:
    texto = await _chat({
        "messages": [{"role": "system", "content": SISTEMA_OFFLINE}, *(m.model_dump() for m in mensajes)],
        "options": {"temperature": 0.3, "num_predict": 700, "num_ctx": 8192},
    }, espera=120)
    if not texto.strip():
        raise LocalNoDisponible("el modelo local devolvió una respuesta vacía")
    return texto
