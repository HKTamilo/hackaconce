<div align="center">

<img src="docs/img/banner.png" alt="Chat Seguro: el gato avisa que el mensaje tiene datos que identifican" width="100%">

### Usa la IA para tu salud sin regalarle quién eres

Antes de consultar a Claude, Gemini o ChatGPT, **Chat Seguro** te muestra qué se podría adivinar de ti,<br>oculta lo que te identifica y **conserva lo clínico** para que la respuesta te sirva.

![Windows](https://img.shields.io/badge/Windows-10_·_11-0078D6) ![macOS](https://img.shields.io/badge/macOS-y_Linux-111111?logo=apple) ![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs) ![Python](https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white) ![Qwen](https://img.shields.io/badge/Qwen_2.5-local-151c86) ![Sin base de datos](https://img.shields.io/badge/base_de_datos-ninguna-2ea44f) ![Estado](https://img.shields.io/badge/estado-prototipo-f2c14e)

[![Ver el video](https://img.shields.io/badge/VER_VIDEO-1:41-e5484d?style=for-the-badge)](https://drive.google.com/file/d/1wSmZKQIz3SzVGAXeciTihsDTlw9I_kGP/view) [![Ver el pitch](https://img.shields.io/badge/VER_PITCH-PDF-151c86?style=for-the-badge)](docs/entrega/10-ModoIncognito.pdf) [![Informe técnico](https://img.shields.io/badge/INFORME_TÉCNICO-UML-0b5566?style=for-the-badge)](docs/entrega/informe-tecnico-arquitectura-uml.pdf)

**[Funciones](#funciones)** · **[Cómo funciona](#cómo-funciona)** · **[Resultados](#resultados)** · **[Instalar](#cómo-correrlo-windows-powershell)** · **[Dónde falla](#dónde-falla)** · **[Documentos](docs/entrega/)**

Hackaconce 2026 · Track 1, Privacidad y datos personales · camino Construir · **Modo Incógnito** (equipo 10)

</div>

---

## El problema

El 28 % de las personas encuestadas en Chile le ha contado a una IA un problema personal que le da vergüenza hablar con otros ([Cadem, abril de 2026](https://www.emol.com/noticias/Nacional/2026/04/15/1197157/cadem-inteligencia-artificial-encuesta-chile.html)). Muchas creen que basta con borrar su nombre y su RUT.

No basta: *«Soy inspectora en un liceo de Coronel, tengo 52 años y me salió TSH 9.4»*. Comuna, oficio y edad, juntos, pueden apuntar a una sola persona.

## Funciones

<img src="docs/img/comparacion.png" alt="A la izquierda lo que escribiste, a la derecha lo que saldría hacia la IA" width="100%">

| | |
|---|---|
| 🐱 **Avisa mientras escribes** | El gato se asusta si ve un RUT, una comuna, un trabajo u otro dato que te identifica |
| 🔍 **Compara antes y después** | Muestra qué se deduce de tu mensaje y qué se nota todavía en el texto protegido |
| 💊 **No toca lo clínico** | Exámenes, remedios y dosis quedan iguales: el modelo solo señala y el código reemplaza |
| 📋 **Copiar y abrir** | Copia el texto protegido y abre Claude, Gemini o ChatGPT. No necesita una clave |
| 💻 **Responder sin internet** | Qwen contesta en tu computador, también sobre el texto protegido |
| 🌡️ **Termómetro del chat** | Anota qué pistas ya salieron y en qué mensaje. No pone nota a nadie |
| 🧼 **Hilo limpio** | Abre un chat nuevo solo con lo médico, copiado tal cual |

<img src="docs/img/termometro.png" alt="El termómetro muestra que el chat ya juntó zona, trabajo y edad" width="100%">

## Cómo funciona

```mermaid
flowchart LR
  subgraph PC["En tu computador"]
    A["Tu mensaje"] --> B["Reglas chilenas"]
    B --> C["GLiNER2 (opcional)"]
    C --> D["Qwen 2.5 7B"]
    D --> E["El código reemplaza"]
    E --> F["Tú revisas"]
  end
  F -- "copias y pegas" --> G["Claude, Gemini o ChatGPT"]
```

1. **Reglas** (`backend/app/reglas.py`): RUT, teléfono, correo, dirección, fechas, edad, comunas, ocupaciones e instituciones. Instantáneas y sin modelos.
2. **GLiNER2** (`backend/app/pii.py`): modelo chico y local para nombres, organizaciones, ciudades y cargos.
3. **Qwen 2.5 7B con Ollama** (`backend/app/local.py`): deduce lo que las reglas no ven. Rechaza cualquier dirección que no sea tu propio equipo.
4. **Unión** (`backend/app/analisis.py`): el modelo solo **señala** trozos y el código los reemplaza, así que **no puede alterar una dosis**. Se descartan las deducciones sin respaldo en el texto.

## Resultados

`backend/evaluar.py` corre los perfiles sintéticos de `perfiles/` (6 en total) con el motor real y cuenta qué datos se protegieron y cuáles se escaparon.

| Configuración | Datos identificadores protegidos | Datos clínicos alterados |
|---|---|---|
| Solo reglas | 29 de 31 | 0 |
| **Reglas + GLiNER2 + Qwen 2.5 7B** | **31 de 31** | **0** |

Son pocos casos inventados por el equipo, no una validación estadística: ver [Dónde falla](#dónde-falla).
Para repetirlo: `cd backend; .venv\Scripts\python evaluar.py` (con Ollama abierto).

## Cómo correrlo (Windows, PowerShell)

Requisitos: Python 3.10+, Node 22.18+ y [Ollama](https://ollama.com) con el modelo local (~5 GB):

```powershell
winget install Git.Git Python.Python.3.13 OpenJS.NodeJS.LTS Ollama.Ollama
ollama pull qwen2.5:7b
git clone https://github.com/FeliRow196/Hackaton_Chat_Seguro.git
cd Hackaton_Chat_Seguro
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
- **La empresa sabe de quién es la cuenta** donde pegas el texto. Los alias no ocultan eso: recomendamos usar un chat temporal.
- **Los datos de salud sí salen** hacia la IA elegida, porque se necesitan para responder bien. Cada empresa los trata según sus términos.
- **Un modelo local chico deduce menos que uno grande:** que no encuentre pistas no significa que no existan, y a veces se equivoca (con «entre 50 y 59 años» dedujo «adulta mayor», que en Chile son 60 o más).
- **Las reglas no cubren todo:** la lista de comunas y oficios es incompleta.
- **GLiNER2 no está validado en español chileno** y puede marcar de más.
- **Aislar un hilo no borra** lo que la IA ya recibió antes.
- **Necesita un computador con buena tarjeta de video:** hoy no llega a quien solo tiene un celular.
- **Evaluación pequeña:** 6 perfiles sintéticos.

Hoja de riesgos y detalle: [`docs/entrega/`](docs/entrega/).

## Quién accede a los datos

- **Tu computador:** el mensaje original, solo en memoria. No hay base de datos ni se registran mensajes.
- **La IA que elijas:** solo el texto que tú copias y pegas. Incluye los datos de salud.
- **Nadie más.** Al responder sin internet no sale nada. El envío directo con clave (`backend/app/nube.py`) sigue en el código, pero la interfaz actual no lo usa.

## Uso de IA declarado

- **Claude Code:** revisión del plan y escritura del código, de la documentación y de este README.
- **Meshy AI:** modelo 3D de la mascota.
- **Qwen 2.5 7B (Ollama, local):** análisis de pistas y respuestas sin internet, dentro del producto.
- **GLiNER2 Privacy Filter PII Multilingual (Fastino, Apache-2.0, local):** detección de nombres, organizaciones, ciudades y cargos.
- **Claude, Gemini o ChatGPT:** responden fuera de la app la consulta que la persona pega.
- **Antigravity (Gemini):** borradores del pitch y de los documentos.

## Estructura

```
backend/   FastAPI: reglas, GLiNER2, Qwen/Ollama, unión, evaluar.py y pruebas
frontend/  Next.js: chat, espejo «qué se nota todavía», termómetro, mascota
perfiles/  Perfiles sintéticos de prueba (nunca datos reales)
docs/      Bases del evento, guía del equipo y documentos de entrega
```

> Todo con datos **sintéticos**: este repositorio no contiene datos personales reales.
