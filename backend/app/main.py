"""API local. No guarda ni registra mensajes: cada pedido se procesa en memoria y se olvida."""
import json
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from . import analisis, local, nube
from .modelos import Analisis, Espejo, PedidoAnalisis, PedidoChat, PedidoEspejo, RespuestaChat

RAIZ = Path(__file__).resolve().parents[2]
load_dotenv(RAIZ / "backend" / ".env")

app = FastAPI(title="Chat Seguro")
app.add_middleware(
    CORSMiddleware, allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"], allow_headers=["content-type"],
)


@app.get("/api/perfiles")
def perfiles() -> list[dict]:
    return [json.loads(p.read_text(encoding="utf-8")) for p in sorted((RAIZ / "perfiles").glob("*.json"))]


@app.post("/api/analizar")
async def analizar(p: PedidoAnalisis) -> Analisis:
    return await analisis.analizar(p.texto, p.enviados, p.alias)


@app.post("/api/espejo")
async def espejo(p: PedidoEspejo) -> Espejo:
    return await analisis.espejo(p.texto, p.enviados)


@app.post("/api/chat")
async def chat(p: PedidoChat) -> RespuestaChat:
    if p.mensajes[-1].role != "user":
        raise HTTPException(422, "El último mensaje debe ser de la persona")
    try:
        if p.destino == "local":
            return RespuestaChat(texto=await local.responder(p.mensajes), destino="local", modelo=local.modelo())
        return RespuestaChat(
            texto=await nube.responder(p.mensajes), destino="claude", modelo=nube.modelo(), simulada=nube.simulado())
    except local.LocalNoDisponible as e:
        raise HTTPException(503, f"No se pudo responder en local: {e}. Nada salió a internet") from e
    except nube.NubeNoDisponible as e:
        raise HTTPException(502, str(e)) from e
