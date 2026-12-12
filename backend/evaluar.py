"""Corre cada perfil de perfiles/*.json con el motor real y cuenta aciertos. Sin interfaz, sin enviar nada a internet.

Uso, dentro de backend/:   .venv\\Scripts\\python evaluar.py        (Mac o Linux: .venv/bin/python evaluar.py)
Solo un perfil:            .venv\\Scripts\\python evaluar.py asma   (filtra por parte del nombre del archivo)

Cada perfil puede traer su respuesta correcta:
  debe_ocultar    trozos que identifican y NO deben quedar en el texto protegido
  debe_conservar  trozos clinicos que deben quedar IGUALES
  dificil         trozos de debe_ocultar que se espera que fallen: se cuentan aparte, para ser honestos con el limite
"""
import asyncio
import json
import sys
import time
from pathlib import Path

from dotenv import load_dotenv

RAIZ = Path(__file__).resolve().parents[1]
load_dotenv(RAIZ / "backend" / ".env")

from app import analisis  # noqa: E402  (despues de cargar .env, para que lea OLLAMA_MODELO y USAR_GLINER)


def proteger(texto: str, fragmentos) -> str:
    for f in sorted(fragmentos, key=lambda f: f.inicio, reverse=True):
        texto = texto[:f.inicio] + f.reemplazo + texto[f.fin:]
    return texto


def esta(trozo: str, texto: str) -> bool:
    return trozo.lower() in texto.lower()


async def evaluar(perfil: dict) -> dict:
    mensaje = perfil["mensaje"]
    t0 = time.perf_counter()
    a = await analisis.analizar(mensaje, [], {})
    seg_analisis = time.perf_counter() - t0
    protegido = proteger(mensaje, a.fragmentos)
    t1 = time.perf_counter()
    e = await analisis.espejo(protegido, [])
    seg_espejo = time.perf_counter() - t1

    ocultar = perfil.get("debe_ocultar", [])
    dificil = set(perfil.get("dificil", []))
    escapan = [t for t in ocultar if esta(t, protegido)]
    return {
        "nombre": perfil["nombre"], "motor": a.motor, "detalle": a.detalle_motor,
        "protegido": protegido, "seg_analisis": seg_analisis, "seg_espejo": seg_espejo,
        "n_ocultar": len(ocultar),
        "escapan": [t for t in escapan if t not in dificil],
        "escapan_dificiles": [t for t in escapan if t in dificil],
        "clinico_roto": [t for t in perfil.get("debe_conservar", []) if not esta(t, protegido)],
        "se_filtra": [f"{d.atributo}: {d.valor}" for d in e.deducciones],
        "fragmentos": [(f.texto, f.tipo, f.reemplazo, f.origen) for f in a.fragmentos],
    }


def main(filtro: str) -> int:
    archivos = [p for p in sorted((RAIZ / "perfiles").glob("*.json")) if filtro in p.name]
    if not archivos:
        print(f"No hay perfiles que contengan «{filtro}».")
        return 1
    resultados = []
    for archivo in archivos:
        perfil = json.loads(archivo.read_text(encoding="utf-8"))
        if "debe_ocultar" not in perfil and "debe_conservar" not in perfil:
            print(f"(se omite {archivo.name}: no trae respuesta correcta)\n")
            continue
        r = asyncio.run(evaluar(perfil))
        resultados.append(r)
        print(f"=== {r['nombre']}")
        print(f"Motor: {r['motor']} ({r['detalle']})   Análisis: {r['seg_analisis']:.1f} s   Espejo: {r['seg_espejo']:.1f} s")
        print(f"Texto protegido: {r['protegido']}")
        for texto, tipo, reemplazo, origen in r["fragmentos"]:
            print(f"   [{origen:6}] {tipo:11} «{texto}» -> {reemplazo}")
        print(f"Se escapan:            {r['escapan'] or 'nada'}")
        print(f"Se escapan (difíciles): {r['escapan_dificiles'] or 'nada'}")
        print(f"Clínico alterado:      {r['clinico_roto'] or 'nada'}")
        print(f"Todavía se nota:       {r['se_filtra'] or 'nada'}\n")

    n = sum(r["n_ocultar"] for r in resultados)
    falla = sum(len(r["escapan"]) + len(r["escapan_dificiles"]) for r in resultados)
    print("=== RESUMEN")
    print(f"{'Perfil':44} {'Motor':20} {'Seg':>5} {'Escapan':>8} {'Clínico roto':>13}")
    for r in resultados:
        esc = len(r["escapan"]) + len(r["escapan_dificiles"])
        print(f"{r['nombre'][:44]:44} {r['motor']:20} {r['seg_analisis']:5.1f} {esc:>3}/{r['n_ocultar']:<4} {len(r['clinico_roto']):>13}")
    print(f"Total: se protegieron {n - falla} de {n} datos que identifican; "
          f"{sum(len(r['clinico_roto']) for r in resultados)} datos clínicos alterados.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else ""))
