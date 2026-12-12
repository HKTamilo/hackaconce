"""API local. No guarda ni registra mensajes: cada pedido se procesa en memoria y se olvida."""
import json
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware

from . import analisis, local, nube, resumen
from .modelos import (
    Analisis, Espejo, Estado, EstadoLocal, PedidoAnalisis, PedidoChat, PedidoClave, PedidoDetectar, PedidoEspejo,
    PedidoResumen, Proveedor, RespuestaChat, Resumen, Tipo,
)

RAIZ = Path(__file__).resolve().parents[2]
load_dotenv(RAIZ / "backend" / ".env")

app = FastAPI(title="Chat Seguro")
app.add_middleware(
    CORSMiddleware, allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST", "DELETE"], allow_headers=["content-type"],
)
# Evita que una pagina web cualquiera le hable a este servidor haciendose pasar por localhost.
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1"])


@app.get("/api/estado")
async def estado() -> Estado:
    disponible, detalle = await local.estado()
    return Estado(
        proveedores=nube.estados(), simulado=nube.simulado(),
        local=EstadoLocal(disponible=disponible, modelo=local.modelo(), detalle=detalle),
    )


@app.post("/api/conexion/{proveedor}", status_code=204)
async def conectar(proveedor: Proveedor, p: PedidoClave) -> None:
    try:
        await nube.conectar(proveedor, p.clave.get_secret_value().strip())
    except nube.NubeNoDisponible as e:
        raise HTTPException(502, str(e)) from e


@app.delete("/api/conexion/{proveedor}", status_code=204)
def desconectar(proveedor: Proveedor) -> None:
    nube.desconectar(proveedor)


@app.get("/api/perfiles")
def perfiles() -> list[dict]:
    return [json.loads(p.read_text(encoding="utf-8")) for p in sorted((RAIZ / "perfiles").glob("*.json"))]


@app.post("/api/detectar")
def detectar(p: PedidoDetectar) -> list[Tipo]:
    """Solo reglas, sin modelo: es instantaneo y sirve para avisar mientras la persona escribe."""
    return list(dict.fromkeys(f.tipo for f in analisis.fragmentar(p.texto, [], {})))


@app.post("/api/analizar")
async def analizar(p: PedidoAnalisis) -> Analisis:
    return await analisis.analizar(p.texto, p.enviados, p.alias)


@app.post("/api/espejo")
async def espejo(p: PedidoEspejo) -> Espejo:
    return await analisis.espejo(p.texto, p.enviados)


@app.post("/api/resumen")
async def resumir(p: PedidoResumen) -> Resumen:
    return await resumen.armar(p.textos, p.pistas)


@app.post("/api/chat")
async def chat(p: PedidoChat) -> RespuestaChat:
    if p.mensajes[-1].role != "user":
        raise HTTPException(422, "El último mensaje debe ser de la persona")
    try:
        if p.destino == "local":
            return RespuestaChat(texto=await local.responder(p.mensajes), destino="local", modelo=local.modelo())
        return RespuestaChat(
            texto=await nube.responder(p.destino, p.mensajes), destino=p.destino,
            modelo=nube.modelo(p.destino), simulada=nube.simulado())
    except local.LocalNoDisponible as e:
        raise HTTPException(503, f"No se pudo responder en local: {e}. Nada salió a internet") from e
    except nube.NubeNoDisponible as e:
        raise HTTPException(502, str(e)) from e
