"""Capa 1 (opcional): detector de datos personales GLiNER2, 100 % local.

Se activa con USAR_GLINER=1. Si el paquete o el modelo no estan, la app sigue con reglas + Qwen y lo declara.
Solo propone trozos de texto: quien los reemplaza (y descarta los clinicos) es analisis.fragmentar().

Privacidad: el paquete `gliner2` tambien trae un cliente de la nube de Fastino (`GLiNER2.from_api`).
Aqui NUNCA se usa: solo `from_pretrained`, con los pesos ya descargados y Hugging Face en modo sin conexion.

Instalar (una vez):  pip install -r requirements-gliner.txt
Descargar el modelo: python -m app.pii --descargar     (unico paso que usa internet)
Probar:              python -m app.pii --probar "Me llamo Ana Pérez y trabajo en el Liceo Los Aromos"
"""
import asyncio
import os
import sys
import threading
from functools import lru_cache

MODELO_POR_DEFECTO = "fastino/gliner2-privacy-filter-PII-multi"

# Etiqueta que se le pregunta al modelo -> tipo de dato de la app (ver analisis.DEL_MODELO).
# Solo lo que las reglas no cubren bien: RUT, telefono, correo, direccion, fecha y edad ya los resuelve reglas.py.
ETIQUETAS = {
    "person": "nombre",
    "organization": "institucion",
    "city": "comuna",
    "job_title": "ocupacion",
}
LARGO_CORTO = 1500  # sobre esto el texto se parte en trozos para no pasarse del contexto del modelo

_candado = threading.Lock()


class PiiNoDisponible(Exception):
    pass


def activo() -> bool:
    return os.getenv("USAR_GLINER", "0").strip() == "1"


def modelo() -> str:
    return os.getenv("GLINER_MODELO", MODELO_POR_DEFECTO).strip() or MODELO_POR_DEFECTO


def _umbral() -> float:
    try:
        return min(max(float(os.getenv("GLINER_UMBRAL", "0.5")), 0.05), 0.99)
    except ValueError:
        return 0.5


@lru_cache(maxsize=1)
def _cargar(nombre: str):
    # Antes de importar nada: que ninguna libreria pueda salir a internet mientras se analiza un mensaje.
    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TRANSFORMERS_OFFLINE"] = "1"
    try:
        from gliner2 import GLiNER2
    except ImportError as e:
        raise PiiNoDisponible("falta instalar gliner2 (pip install -r requirements-gliner.txt)") from e
    try:
        return GLiNER2.from_pretrained(nombre)
    except Exception as e:  # el paquete lanza varios tipos segun falte el archivo, la memoria o la version
        raise PiiNoDisponible(f"no se pudo cargar {nombre}: ejecuta «python -m app.pii --descargar»") from e


def _textos(valor) -> list[str]:
    """La salida trae cada etiqueta como lista de textos o de {text, start, end, confidence}."""
    salida = []
    for v in valor if isinstance(valor, list) else []:
        t = v.get("text") if isinstance(v, dict) else v
        if isinstance(t, str) and t.strip():
            salida.append(t.strip())
    return salida


def interpretar(resultado) -> list[dict]:
    """De la salida del modelo a [{"texto", "tipo"}], el mismo formato que propone Qwen."""
    entidades = resultado.get("entities") if isinstance(resultado, dict) else None
    if not isinstance(entidades, dict):
        return []
    vistos, salida = set(), []
    for etiqueta, tipo in ETIQUETAS.items():
        for t in _textos(entidades.get(etiqueta)):
            if (clave := (tipo, t.lower())) not in vistos:
                vistos.add(clave)
                salida.append({"texto": t, "tipo": tipo})
    return salida


def _detectar(texto: str) -> list[dict]:
    extractor = _cargar(modelo())
    largo = len(texto) > LARGO_CORTO
    try:
        with _candado:  # un solo analisis a la vez dentro del modelo
            resultado = (extractor.extract_entities_long if largo else extractor.extract_entities)(
                texto, list(ETIQUETAS), threshold=_umbral())
    except Exception as e:
        raise PiiNoDisponible(f"GLiNER2 falló al analizar: {type(e).__name__}") from e
    return interpretar(resultado)


async def fragmentos(texto: str) -> list[dict]:
    """Trozos que el modelo ve como datos personales. Lanza PiiNoDisponible si no se pudo."""
    return await asyncio.to_thread(_detectar, texto)


def _descargar() -> None:
    """Unico paso con internet: baja los pesos a la cache de Hugging Face de este usuario."""
    from gliner2 import GLiNER2  # sin pasar por _cargar: aqui si hace falta la red
    GLiNER2.from_pretrained(modelo())
    print(f"Listo: {modelo()} quedó en la cache local. Desde ahora funciona sin internet.")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--descargar"]:
        _descargar()
    elif sys.argv[1:2] == ["--probar"] and len(sys.argv) > 2:
        for f in _detectar(sys.argv[2]):
            print(f"{f['tipo']:12} {f['texto']}")
    else:
        sys.exit("Uso: python -m app.pii --descargar | --probar \"texto\"")
