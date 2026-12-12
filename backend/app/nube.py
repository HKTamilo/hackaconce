"""Capa 3: la IA externa. El unico archivo del proyecto que envia texto a internet."""
import os
from typing import NamedTuple

import anthropic
import openai

from .modelos import EstadoProveedor, Proveedor, Turno

SISTEMA = """Eres un asistente que orienta en salud a personas en Chile. Responde en español de Chile, claro, cálido y breve
(máximo 180 palabras), en texto simple sin tablas, encabezados ni asteriscos.
Algunos datos fueron reemplazados para proteger a la persona: alias como «Centro de Salud A» o «Comuna A», y
marcas como «[trabajo]». Trátalos como nombres normales, escríbelos idénticos cuando los menciones y no
pidas ni intentes adivinar los datos reales.
Explica e informa, pero no reemplaces al equipo médico: no indiques cambios de dosis. Ante síntomas graves,
recomienda llamar al 131 (SAMU) o ir a urgencias."""


class Datos(NamedTuple):
    nombre: str
    empresa: str
    var_clave: str
    var_modelo: str
    modelo: str
    url: str | None = None


PROVEEDORES: dict[Proveedor, Datos] = {
    "claude": Datos("Claude", "Anthropic", "ANTHROPIC_API_KEY", "CLAUDE_MODELO", "claude-haiku-5-5"),
    "gemini": Datos("Gemini", "Google", "GEMINI_API_KEY", "GEMINI_MODELO", "gemini-3.8-flash",
                    "https://generativelanguage.googleapis.com/v1beta/openai/"),
    "gpt": Datos("ChatGPT", "OpenAI", "OPENAI_API_KEY", "GPT_MODELO", "gpt-6-luna", "https://api.openai.com/v1"),
}

# Claves puestas desde la interfaz: viven solo en memoria. None = desconectado a mano.
_claves: dict[Proveedor, str | None] = {}


class NubeNoDisponible(Exception):
    pass


def _clave(p: Proveedor) -> str | None:
    return _claves[p] if p in _claves else os.getenv(PROVEEDORES[p].var_clave) or None


def modelo(p: Proveedor) -> str:
    return os.getenv(PROVEEDORES[p].var_modelo) or PROVEEDORES[p].modelo


def simulado() -> bool:
    return os.getenv("MODO_SIMULADO") == "1"


def estados() -> list[EstadoProveedor]:
    return [EstadoProveedor(id=p, nombre=d.nombre, empresa=d.empresa, modelo=modelo(p), conectado=bool(_clave(p)))
            for p, d in PROVEEDORES.items()]


def _cliente(p: Proveedor, clave: str):
    if p == "claude":
        return anthropic.AsyncAnthropic(api_key=clave, timeout=45, max_retries=1)
    return openai.AsyncOpenAI(api_key=clave, base_url=PROVEEDORES[p].url, timeout=45, max_retries=1)


def _traducir(p: Proveedor, e: Exception) -> NubeNoDisponible:
    """Error en español y sin el detalle original, que podria repetir parte del mensaje."""
    nombre, estado = PROVEEDORES[p].nombre, getattr(e, "status_code", None)
    if estado in (401, 403) or (p == "gemini" and estado == 400 and "api key" in str(e).lower()):
        return NubeNoDisponible(f"{nombre} no aceptó la clave. Revisa que esté completa y activa")
    if estado == 404:
        return NubeNoDisponible(f"Tu cuenta de {nombre} no tiene acceso al modelo {modelo(p)}")
    if estado == 429:
        return NubeNoDisponible(f"{nombre} rechazó la consulta por límite de uso o falta de saldo")
    if estado:
        return NubeNoDisponible(f"{nombre} respondió con error {estado}")
    return NubeNoDisponible(f"No hay conexión con {nombre}")


async def _probar(p: Proveedor, clave: str) -> None:
    """Comprueba clave y modelo sin enviar ningun mensaje."""
    try:
        async with _cliente(p, clave) as c:
            await c.models.retrieve(modelo(p))
    except (anthropic.AnthropicError, openai.OpenAIError) as e:
        raise _traducir(p, e) from e
    except (UnicodeError, ValueError) as e:  # simbolos que no pueden ir en una clave
        raise NubeNoDisponible("Esa clave tiene caracteres inválidos. Cópiala de nuevo") from e


async def conectar(p: Proveedor, clave: str) -> None:
    await _probar(p, clave)
    _claves[p] = clave


def desconectar(p: Proveedor) -> None:
    _claves[p] = None


async def responder(p: Proveedor, mensajes: list[Turno]) -> str:
    nombre = PROVEEDORES[p].nombre
    if simulado():
        return (f"[Respuesta simulada, no viene de {nombre}] Esto fue lo que habría recibido:\n\n"
                + mensajes[-1].content)
    if not (clave := _clave(p)):
        raise NubeNoDisponible(f"Conecta {nombre} para enviar este mensaje")
    historial = [{"role": m.role, "content": m.content} for m in mensajes]
    try:
        async with _cliente(p, clave) as c:
            if p == "claude":
                r = await c.messages.create(
                    model=modelo(p), max_tokens=8000, system=SISTEMA, output_config={"effort": "low"},
                    messages=historial,
                )
                rechazo = r.stop_reason == "refusal"
                texto = "".join(b.text for b in r.content if b.type == "text")
            else:
                r = await c.chat.completions.create(
                    model=modelo(p), reasoning_effort="low",
                    messages=[{"role": "system", "content": SISTEMA}, *historial],
                    # OpenAI puede guardar las conversaciones: se pide que no. Gemini no acepta este campo.
                    **({"store": False} if p == "gpt" else {}),
                )
                opcion = r.choices[0] if r.choices else None
                rechazo = opcion is None or opcion.finish_reason == "content_filter"
                texto = (opcion.message.content or "") if opcion else ""
    except (anthropic.AnthropicError, openai.OpenAIError) as e:
        raise _traducir(p, e) from e
    if rechazo:
        raise NubeNoDisponible(f"{nombre} prefirió no responder esta consulta")
    if not texto.strip():
        raise NubeNoDisponible(f"{nombre} devolvió una respuesta vacía")
    return texto.strip()
