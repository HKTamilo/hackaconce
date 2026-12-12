# Chat Seguro

Muestra qué podría adivinar una IA de tu mensaje **antes** de enviarlo, reemplaza lo que te identifica y conserva lo clínico.
Hackaconce 2026, Track 1 (Privacidad y datos personales), camino Construir.

## Correrlo

Requiere Python 3.10+, Node 22.18+ y [Ollama](https://ollama.com). Se usan dos terminales.

**1. Modelo local.** PC con RTX 4060: `ollama pull qwen2.5:7b`. Mac con 8 GB: `ollama pull qwen2.5:3b` y `OLLAMA_MODELO=qwen2.5:3b` en `backend/.env`.

**2. Backend** (desde `backend/`)

| Mac / Linux | Windows |
|---|---|
| `python3 -m venv .venv` | `py -m venv .venv` |
| `.venv/bin/pip install -r requirements.txt` | `.venv\Scripts\pip install -r requirements.txt` |
| `cp .env.example .env` y poner la clave | `copy .env.example .env` y poner la clave |
| `.venv/bin/python -m uvicorn app.main:app --port 8000` | `.venv\Scripts\python -m uvicorn app.main:app --port 8000` |

**3. Interfaz** (desde `frontend/`): `npm install` y `npm run dev`. Abrir http://localhost:3000.

Sin clave de Claude se puede ensayar con `MODO_SIMULADO=1`: la interfaz rotula la respuesta como simulada.

## Perfiles de prueba

Cada archivo de `perfiles/*.json` es un botón en la interfaz. Copiar ahí los **tres perfiles ficticios del kit** con el mismo
formato de `00-ejemplo-propio.json`. Nunca usar datos reales.

## Cómo funciona

1. `backend/app/reglas.py`: RUT, teléfono, correo, dirección, fechas, edad, comunas e instituciones, sin modelos.
2. `backend/app/local.py`: modelo local en Ollama. Rechaza cualquier dirección que no sea este equipo.
3. `backend/app/analisis.py`: une ambas. El modelo solo **señala** trozos y el código los reemplaza, para que no pueda cambiar
   una dosis. Se descartan las deducciones cuyas pistas no estén en el texto.
4. El mismo análisis se repite sobre el texto protegido, para mostrar lo que todavía se filtra.
5. `backend/app/nube.py`: único archivo que envía texto a internet (Claude).
6. `frontend/lib/camuflaje.ts`: repone los datos reales solo en la pantalla.

## Quién accede a los datos

- **Este computador:** el mensaje original, solo en memoria. No hay base de datos ni se registran mensajes.
- **Anthropic:** el texto protegido, **que incluye los datos de salud**, o el original si la persona lo elige.
- **Nadie más.** En modo local no sale nada.

## Límites conocidos

- Es seudonimización, no anonimización: una enfermedad rara o una combinación inusual puede seguir identificando.
- Un modelo local pequeño deduce menos que uno grande: que no encuentre pistas no significa que no existan.
- La lista de comunas no está completa, y sin Ollama solo actúan las reglas (la interfaz lo avisa).

## Pruebas

`.venv/bin/python -m pytest -q` en `backend/` y `npm test` en `frontend/`.

## Declaración de uso de IA

- **Claude Code:** revisión del plan y escritura de la base de este código.
- **Claude Haiku 5.5:** responde la consulta protegida dentro del producto.
- **Qwen 2.5:** análisis y respuestas locales dentro del producto.
- Completar con las demás herramientas que use el equipo.
