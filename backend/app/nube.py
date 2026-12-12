"""Capa 3: Claude. El unico archivo del proyecto que envia texto a internet."""
import os

import anthropic

from .modelos import Turno

SISTEMA = """Eres un asistente que orienta en salud a personas en Chile. Responde en español de Chile, claro, cálido y breve
(máximo 180 palabras), en texto simple sin tablas ni encabezados.
Algunos datos fueron reemplazados para proteger a la persona: alias como «Centro de Salud A» o «Comuna A», y
marcas como «[trabajo]». Trátalos como nombres normales, escríbelos idénticos cuando los menciones y no
pidas ni intentes adivinar los datos reales.
Explica e informa, pero no reemplaces al equipo médico: no indiques cambios de dosis. Ante síntomas graves,
recomienda llamar al 131 (SAMU) o ir a urgencias."""


class NubeNoDisponible(Exception):
    pass


def modelo() -> str:
    return os.getenv("CLAUDE_MODELO", "claude-haiku-5-5")


def simulado() -> bool:
    return os.getenv("MODO_SIMULADO") == "1"


async def responder(mensajes: list[Turno]) -> str:
    if simulado():
        return ("[Respuesta simulada, no viene de Claude] Recibí tu mensaje protegido. Esto fue lo que llegó:\n\n"
                + mensajes[-1].content)
    try:
        async with anthropic.AsyncAnthropic(timeout=45, max_retries=1) as cliente:
            r = await cliente.messages.create(
                model=modelo(), max_tokens=8000, system=SISTEMA,
                output_config={"effort": "low"},
                messages=[{"role": m.role, "content": m.content} for m in mensajes],
            )
    except anthropic.AuthenticationError as e:
        raise NubeNoDisponible("La credencial de Claude no es válida. Revisa backend/.env") from e
    except anthropic.RateLimitError as e:
        raise NubeNoDisponible("Claude está recibiendo demasiadas consultas. Intenta en un momento") from e
    except anthropic.APIStatusError as e:
        raise NubeNoDisponible(f"Claude respondió con error {e.status_code}") from e
    except anthropic.APIConnectionError as e:
        raise NubeNoDisponible("No hay conexión con Claude") from e
    except (anthropic.AnthropicError, TypeError) as e:  # el SDK avisa asi cuando no hay credencial
        raise NubeNoDisponible("Falta la credencial de Claude. Revisa backend/.env") from e
    if r.stop_reason == "refusal":
        raise NubeNoDisponible("Claude prefirió no responder esta consulta")
    texto = "".join(b.text for b in r.content if b.type == "text").strip()
    if not texto:
        raise NubeNoDisponible("Claude devolvió una respuesta vacía")
    return texto
