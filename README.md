# Chat Seguro

**Un filtro de privacidad para consultar a una IA sobre tu salud sin regalarle quién eres.**

Hackaconce 2026 · Track 1 (Privacidad y datos personales) · camino **Construir** · Grupo 10

Antes de enviar tu mensaje a ChatGPT, Gemini o Claude, Chat Seguro te muestra qué podría adivinar la IA de ti, reemplaza lo que te identifica por alias,
**conserva lo clínico** (diagnósticos, exámenes, dosis) para que la respuesta siga siendo útil, y repone tus datos reales solo en tu pantalla.

> Todo con datos **sintéticos**: este repositorio no contiene datos personales reales.

## El problema

En Chile el 69 % de las personas usa IA a diario y el 28 % le ha contado algo que le da vergüenza contarle a otra persona (Cadem, abril 2026; cifras de las
[bases del evento](docs/bases-hackaconce-2026.md)). Mucha gente consulta por salud: un examen, un remedio, un síntoma.

Aunque no escribas tu nombre ni tu RUT, el mensaje delata: *«Soy inspectora en un liceo de Coronel, tengo 52 años y me salió TSH 9.4»*. Comuna + oficio +
edad pueden apuntar a una persona, y esos datos quedan en servidores de una empresa extranjera.

## Cómo funciona

```
 Tu mensaje ──► 1. Reglas ──► 2. GLiNER2 ──► 3. Qwen 2.5 7B ──► 4. Seudonimización ──► IA que elijas
 (solo en tu     RUT, teléfono,  nombres, orgs,  deduce pistas     alias en lugar de        (o respuesta local,
  computador)    correo, fechas  ciudades,       indirectas        lo que identifica;       sin internet)
                 comunas, edad   cargos          (oficio, edad…)   lo clínico queda igual
```

1. **Reglas** (`backend/app/reglas.py`): RUT, teléfono, correo, dirección, fechas, edad, comunas e instituciones. Sin modelos, instantáneo.
2. **GLiNER2** (`backend/app/pii.py`): modelo chico (0,3B, Apache-2.0) especializado en nombres, organizaciones, ciudades y cargos. Corre local.
3. **Qwen 2.5 7B vía Ollama** (`backend/app/local.py`): modelo local que **deduce** lo que las reglas no ven. Rechaza cualquier dirección que no sea tu propio equipo.
4. **Unión** (`backend/app/analisis.py`): el modelo solo **señala** trozos del texto y el código los reemplaza, así que **no puede alterar una dosis ni un valor de examen**.
   Se descartan las deducciones cuyas pistas no estén en el texto.

Lo que ve la persona:

- **«Qué se nota todavía»**: un espejo que repite el análisis sobre el texto ya protegido y muestra lo que aún se podría deducir. Así no hay falsa sensación de seguridad.
- **Seudonimización con alias**: lo que identifica se reemplaza por un alias; el dato real solo se repone en tu pantalla al mostrar la respuesta.
- **Copiar texto protegido y abrir la IA elegida**: sin API key, copias el mensaje protegido y se abre la web de Claude, Gemini o ChatGPT.
- **Conexión por API** (opcional): envía el texto protegido y muestra la respuesta con tus datos repuestos localmente. Cada chat queda atado a una sola IA.
- **Responder aquí, sin internet**: Qwen contesta en tu computador sobre el texto ya anonimizado, mostrando los alias; nada sale de tu equipo.
- **Termómetro del chat e hilo limpio**: cuenta qué pistas ya salieron en el chat (sin poner nota a nadie) y arma un resumen solo con lo médico para seguir en un chat nuevo.
- **Mascota 3D** que reacciona mientras escribes (detección solo con reglas, en tu equipo).

## Resultados

`backend/evaluar.py` corre los perfiles sintéticos de `perfiles/` (6 en total) con el motor real y cuenta qué datos se protegieron y cuáles se escaparon.

| Configuración | Datos identificadores protegidos | Datos clínicos alterados |
|---|---|---|
| Solo reglas | 29 de 31 | — |
| **Reglas + GLiNER2 + Qwen 2.5 7B** | **31 de 31** | **0** |

Son pocos casos inventados por el equipo, no una validación estadística: ver [Dónde falla](#dónde-falla).
Para repetirlo: `cd backend; .venv\Scripts\python evaluar.py` (con Ollama abierto).

## Cómo correrlo (Windows, PowerShell)

Requisitos: Python 3.10+, Node 22.18+ y [Ollama](https://ollama.com) con el modelo local (~5 GB):

```powershell
winget install Git.Git Python.Python.3.13 OpenJS.NodeJS.LTS Ollama.Ollama
ollama pull qwen2.5:7b
git clone https://github.com/FeliRow196/Track_1_Grupo10.git
cd Track_1_Grupo10
```

**Backend** (primera ventana):

```powershell
cd backend
py -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --port 8000
```

**Frontend** (segunda ventana):

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Abre <http://localhost:3000>. Abajo a la izquierda debe decir **Modelo local: qwen2.5:7b** con punto verde. Pulsa un perfil de ejemplo y «Revisar mensaje».

- **GLiNER2 es opcional** y viene apagado por defecto: instalación y `USAR_GLINER=1` en [`docs/guia-del-equipo.md`](docs/guia-del-equipo.md#detector-gliner2-opcional).
- **Sin Ollama** la app sigue funcionando solo con reglas y lo avisa en pantalla («Revisión básica»).
- **Mac/Linux, claves de IA, problemas frecuentes y pruebas:** [`docs/guia-del-equipo.md`](docs/guia-del-equipo.md).
- Pruebas: `backend\.venv\Scripts\python -m pytest -q` y, en `frontend`, `npm.cmd test`.

## Dónde falla

Preferimos decirlo nosotros:

- **Seudonimización no es anonimato.** Una enfermedad rara o una combinación inusual de datos puede seguir identificando a la persona.
- **Los datos de salud sí salen** hacia la IA elegida, porque se necesitan para responder bien. Cada empresa los trata según sus términos (Gemini gratis puede usarlos para mejorar sus productos).
- **Un modelo local chico deduce menos que uno grande:** que no encuentre pistas no significa que no existan, y a veces se equivoca (con «entre 50 y 59 años» dedujo «adulta mayor», que en Chile son 60 o más).
- **Las reglas no cubren todo:** la lista de comunas y oficios es incompleta.
- **GLiNER2 no está validado en español chileno** y puede marcar de más.
- **Aislar un hilo no borra** lo que la IA ya recibió antes.
- **Necesita un computador con buena tarjeta de video:** hoy no llega a quien solo tiene un celular.
- **Evaluación pequeña:** 6 perfiles sintéticos.

Hoja de riesgos y detalle: [`docs/entrega/`](docs/entrega/).

## Quién accede a los datos

- **Tu computador:** el mensaje original, solo en memoria. No hay base de datos ni se registran mensajes.
- **La IA que elijas:** el texto protegido (incluye los datos de salud), o el original si tú decides enviarlo.
- **Nadie más.** Al responder sin internet no sale nada. El único archivo que envía texto a internet es `backend/app/nube.py`.

## Uso de IA declarado

- **Claude Code:** revisión del plan y escritura del código, de la documentación y de este README.
- **Meshy AI:** modelo 3D de la mascota.
- **Qwen 2.5 7B (Ollama, local):** análisis de pistas y respuestas sin internet, dentro del producto.
- **GLiNER2 Privacy Filter PII Multilingual (Fastino, Apache-2.0, local):** detección de nombres, organizaciones, ciudades y cargos.
- **Claude Haiku 5.5, Gemini 3.8 Flash o GPT-6 Luna:** responden la consulta ya protegida, según cuál elija la persona.

## Estructura

```
backend/   FastAPI: reglas, GLiNER2, Qwen/Ollama, unión, evaluar.py y pruebas
frontend/  Next.js: chat, espejo «qué se nota todavía», termómetro, mascota
perfiles/  Perfiles sintéticos de prueba (nunca datos reales)
docs/      Bases del evento, guía del equipo y documentos de entrega
```
