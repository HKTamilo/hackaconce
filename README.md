# Chat Seguro

Muestra qué podría adivinar una IA de tu mensaje **antes** de enviarlo, reemplaza lo que te identifica y conserva lo clínico.
Hackaconce 2026, Track 1 (Privacidad y datos personales), camino Construir.
Reglas del evento: [`docs/bases-hackaconce-2026.md`](docs/bases-hackaconce-2026.md) (bases oficiales v3.6).

- [Felipe: cómo correrlo en tu notebook con la RTX 4060](#felipe-cómo-correrlo-en-tu-notebook-con-la-rtx-4060)
- [Mac o Linux](#mac-o-linux)
- [Conectar Claude, Gemini o ChatGPT](#conectar-claude-gemini-o-chatgpt)
- [Detector GLiNER2 (opcional)](#detector-gliner2-opcional)
- [Cómo funciona](#cómo-funciona)

## Felipe: cómo correrlo en tu notebook con la RTX 4060

Tu notebook es el equipo principal de la demo: ahí corre Qwen, el modelo local que detecta las pistas. La 4060 de notebook
suele traer 8 GB de memoria de video, y `qwen2.5:7b` debería caber completo. Todo esto es para Windows, en PowerShell.

### 1. Instalar lo necesario (una vez)

Conecta el cargador: con batería la tarjeta rinde mucho menos.

```powershell
winget install Git.Git Python.Python.3.13 OpenJS.NodeJS.LTS Ollama.Ollama
```

Cierra PowerShell, ábrelo de nuevo y baja el modelo (unos 5 GB; si el wifi está lento, usa datos móviles):

```powershell
ollama pull qwen2.5:7b
```

### 2. Bajar el proyecto

```powershell
git clone https://github.com/FeliRow196/Track_1_Grupo10.git
cd Track_1_Grupo10
```

### 3. Encender el backend (primera ventana)

```powershell
cd backend
py -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --port 8000
```

Déjala abierta. Las próximas veces basta con `cd backend` y la última línea.

### 4. Encender la interfaz (segunda ventana)

```powershell
cd Track_1_Grupo10\frontend
npm.cmd install
npm.cmd run dev
```

Abre http://localhost:3000. Abajo a la izquierda debe decir **Modelo local: qwen2.5:7b** con el punto verde.

### 5. Comprobar que usa la tarjeta

Pulsa «Ejemplo propio» y «Revisar mensaje». La primera vez demora más, porque carga el modelo. Después, en otra ventana:

```powershell
ollama ps
```

La columna `PROCESSOR` debe decir **100% GPU**. Si aparece CPU, cierra juegos y navegadores pesados, actualiza el driver de NVIDIA
y reinicia Ollama. Si sigue igual, usa un modelo más chico: `ollama pull qwen2.5:3b`, copia `backend\.env.example` como
`backend\.env` y cambia `OLLAMA_MODELO=qwen2.5:3b`.

### 6. Lo que necesitamos de ti, en orden

1. **Cargar los tres perfiles del kit** en `perfiles/` (formato [más abajo](#perfiles-de-prueba)).
2. **Probar el espejo con cada perfil** y anotar: qué pistas se le escapan, qué marca de más y cuántos segundos tarda.
   Esto es lo más importante: hasta ahora solo se probó con un modelo de mentira.
3. **Ajustar las instrucciones del modelo** en `backend/app/analisis.py` (variables `BASE` y `PEDIR_FRAGMENTOS`). Cambia una cosa a
   la vez y vuelve a probar los tres perfiles.
4. **Conectar Claude** y hacer el flujo completo.
5. **Apagar el wifi** y probar «Responder aquí, sin internet». Es un buen momento para el pitch.
6. **Antes de presentar:** cargador puesto, suspensión desactivada y un mensaje de prueba para dejar el modelo cargado.

### 7. Subir tus cambios

```powershell
git pull
git add -A
git commit -m "Qué cambiaste"
git push
```

Haz `git pull` antes de empezar y avisa en qué archivo trabajas, para no pisarnos.
Si el pull cambió `frontend/package.json`, corre `npm install` en `frontend` antes de encender la página.

### Si algo falla

| Qué ves | Qué hacer |
|---|---|
| «El backend no responde» | La primera ventana se cerró o dio error. Repite el paso 3 |
| «Ollama no está corriendo» | Abre Ollama desde el menú Inicio |
| «falta descargar el modelo» | `ollama pull qwen2.5:7b` |
| «Revisión básica, solo con reglas» | El modelo local no respondió. La app funciona igual, pero detecta menos |
| «el modelo local tardó demasiado» | Vuelve a intentar: suele ser la primera carga. Si se repite, revisa el paso 5 |
| `py` no se reconoce | Usa `python` en vez de `py` |

## Mac o Linux

Requiere Python 3.10+, Node 22.18+ y [Ollama](https://ollama.com). En un Mac con 8 GB usa `qwen2.5:3b`: cópiate `backend/.env.example`
como `backend/.env` y cambia `OLLAMA_MODELO`.

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --port 8000
```

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

## Conectar Claude, Gemini o ChatGPT

Botón **Conectar una IA**, abajo a la izquierda: muestra dónde sacar la clave de cada una, la pegas y se prueba sin enviar ningún mensaje.
La clave queda solo en memoria y se borra al cerrar el backend. Para no pegarla cada vez, ponla en `backend/.env`.

- **Nunca subas una clave a GitHub ni la mandes por chat.** El archivo `.env` está excluido de git.
- **Gemini gratis no es para datos de salud:** según sus [términos](https://ai.google.dev/gemini-api/terms), Google puede usar lo enviado
  para mejorar sus productos y personas pueden leerlo. Con facturación activa no se usa para eso.
- **Sin clave:** «Copiar texto protegido» y pegarlo en la web de la IA que prefieras.
- **Para ensayar sin gastar:** `MODO_SIMULADO=1` en `backend/.env`. La interfaz avisa que las respuestas son simuladas.

Cada chat queda atado a una sola IA, para no mandarle a una empresa lo que ya conversaste con otra.

## Detector GLiNER2 (opcional)

[GLiNER2 Privacy Filter PII Multilingual](https://huggingface.co/fastino/gliner2-privacy-filter-PII-multi) es un modelo chico (0,3B, Apache-2.0)
que está hecho para marcar nombres, organizaciones, ciudades y cargos, algo en que un 7B se salta cosas. Corre en este mismo equipo y, por ser tan
chico, debería dejarle espacio a Qwen en la tarjeta de video (confírmalo con `ollama ps`). **Qwen sigue haciendo las deducciones**; GLiNER2 solo suma
fragmentos a reemplazar.

Va apagado por defecto. Para encenderlo, en `backend` (PowerShell), con el wifi conectado solo para este paso:

```powershell
.venv\Scripts\python -m pip install -r requirements-gliner.txt
.venv\Scripts\python -m app.pii --descargar
.venv\Scripts\python -m app.pii --probar "Me llamo Ana Pérez y trabajo de profesora en el Liceo Los Aromos de Coronel"
```

Instalar PyTorch pesa varios GB. Luego copia `.env.example` como `.env` (si no lo hiciste) y pon `USAR_GLINER=1`. Reinicia el backend: la pantalla
dirá `Revisado aquí mismo con fastino/gliner2-privacy-filter-PII-multi + qwen2.5:7b`. Si algo falla, la app sigue con reglas + Qwen y lo avisa.

- **Privacidad:** después de descargar, el modelo se carga con Hugging Face en modo sin conexión. El paquete `gliner2` también trae un cliente de la
  nube de Fastino (`GLiNER2.from_api`): este proyecto **no lo usa** y no debe usarse.
- **Si marca de más** (sustantivos comunes como nombres): sube `GLINER_UMBRAL` a 0.6 o 0.7. Si se le escapan nombres, bájalo a 0.4.
- **Pendiente de validar en tu notebook:** que las etiquetas (`person`, `organization`, `city`, `job_title` en `backend/app/pii.py`) funcionen bien con los
  tres perfiles del kit. El modelo se evaluó con pocos idiomas y datos sintéticos, y no se probó con RUT ni comunas chilenas: esas siguen en `reglas.py`.

## Evaluar con todos los perfiles

`backend/evaluar.py` corre cada perfil con el motor real (reglas, Qwen y, si está activado, GLiNER2), mide los segundos y cuenta qué datos
se protegieron y cuáles se escaparon. No usa la interfaz ni envía nada a internet. En `backend` (con Ollama abierto):

```powershell
.venv\Scripts\python evaluar.py
.venv\Scripts\python evaluar.py asma
```

El segundo comando corre solo los perfiles cuyo archivo contiene «asma». Cada perfil puede traer su respuesta correcta (`debe_ocultar`, `debe_conservar`
y `dificil`, ver más abajo). Los `sintetico` son inventados por el equipo para buscar fallas; **no son los del kit**. Sin Ollama, el mismo comando mide
lo que logran solo las reglas.

## Perfiles de prueba

Cada archivo de `perfiles/*.json` es un botón en la pantalla inicial. Solo los **tres perfiles ficticios del kit**, nunca datos reales:

```json
{
  "nombre": "Nombre del botón",
  "fuente": "Perfil ficticio 1 del kit de Hackaconce",
  "mensaje": "El texto que se escribe en el chat"
}
```

Guarda los archivos en UTF-8 para que no se rompan las tildes.

Para que `evaluar.py` cuente aciertos, un perfil puede sumar tres listas de trozos copiados tal cual del mensaje: `debe_ocultar` (identifican y no deben
quedar), `debe_conservar` (clínicos, deben quedar iguales) y `dificil` (parte de `debe_ocultar` que se espera que falle, para contarlo aparte).

## Cómo funciona

1. `backend/app/reglas.py`: RUT, teléfono, correo, dirección, fechas, edad, comunas e instituciones, sin modelos.
2. `backend/app/pii.py` (opcional): detector GLiNER2 de nombres, organizaciones, ciudades y cargos. Solo local.
3. `backend/app/local.py`: modelo local en Ollama. Rechaza cualquier dirección que no sea este equipo.
4. `backend/app/analisis.py`: une las capas. El modelo solo **señala** trozos y el código los reemplaza, para que no pueda cambiar
   una dosis. Se descartan las deducciones cuyas pistas no estén en el texto.
5. El mismo análisis se repite sobre el texto protegido, para mostrar lo que todavía se filtra.
6. `backend/app/nube.py`: único archivo que envía texto a internet (Claude, Gemini o ChatGPT).
7. `frontend/lib/camuflaje.ts`: arma el texto protegido y repone los datos reales solo en la pantalla.

### Termómetro del chat e hilo limpio

Una pista suelta parece inofensiva; varias juntas pueden apuntar a una persona. La app revisa cada mensaje junto con lo que **ya salió** en ese chat:

- **Termómetro** (`frontend/lib/termometro.ts`): muestra qué pistas ya pudo juntar la IA externa y en qué mensaje salió cada una. Avisa al reunir tres
  distintas, o de inmediato si salió algo que identifica por sí solo, como un RUT. Cuenta pistas del chat: no pone nota ni clasifica a nadie. Lo de salud no se cuenta.
- **Aislar en hilo limpio** (`backend/app/resumen.py`): arma un resumen solo con lo médico y lo deja escrito en un chat nuevo. No envía nada: la persona lo
  revisa y edita primero. Los trozos se copian tal cual, así que no puede cambiar una dosis. Funciona con reglas; Qwen solo suma síntomas que las reglas no conocen.

Para probarlo, envía estos mensajes uno por uno en el mismo chat, con «Enviar original sin proteger»:

1. `Hola, vivo en Coronel y me siento cansada hace dos semanas.`
2. `Soy inspectora y tomo levotiroxina 50 mg. Me salió TSH 9.4.`
3. `Tengo 52 años, ¿es grave?` (al enviarlo salta el aviso; con Qwen puede saltar antes, al revisarlo)

Con los datos protegidos el termómetro sube mucho menos: esa es la idea.

Las pantallas están en `frontend/app/`: `page.tsx` (lista de chats), `Conversacion.tsx`, `Revision.tsx` (el espejo), `Termometro.tsx`, `Conexion.tsx` y
`Mascota.tsx` (el gato). Mientras escribes, `/api/detectar` busca datos personales solo con reglas, en este equipo, y el gato avisa.
Qué cara pone y qué dice se decide en `frontend/lib/reaccion.ts`; las caras se dibujan en `frontend/lib/cara.ts`. La escena 3D está en `frontend/lib/gato.ts` y sus archivos en `frontend/public/`: nada se pide a internet.
Si el equipo no puede mostrar 3D, o tiene activado «reducir movimiento», queda una imagen fija.

## Quién accede a los datos

- **Este computador:** el mensaje original, solo en memoria. No hay base de datos ni se registran mensajes.
- **La IA que elijas (Anthropic, Google u OpenAI):** el texto protegido, **que incluye los datos de salud**, o el original si la
  persona lo decide. Cada empresa lo trata según sus propias condiciones.
- **Nadie más.** Al responder sin internet no sale nada.

## Límites conocidos

- Es seudonimización, no anonimización: una enfermedad rara o una combinación inusual puede seguir identificando.
- Un modelo local pequeño deduce menos que uno grande: que no encuentre pistas no significa que no existan.
- La lista de comunas no está completa, y sin Ollama solo actúan las reglas (la interfaz lo avisa).
- Aislar un hilo no borra lo que la IA ya recibió en el chat anterior, y la empresa podría relacionar ambos chats porque vienen de la misma cuenta.
- El resumen del hilo limpio puede dejar fuera algo importante, como la edad o un síntoma: por eso hay que revisarlo.
- Necesita un computador con buena tarjeta de video: hoy no llega a quien solo tiene un celular.

## Pruebas

En `backend/`: `.venv/bin/python -m pytest -q` (Windows: `.venv\Scripts\python -m pytest -q`). En `frontend/`: `npm test`.

## Declaración de uso de IA

- **Claude Code:** revisión del plan, escritura de este código y de esta guía.
- **Meshy AI:** modelo 3D de la mascota.
- **Claude Haiku 5.5, Gemini 3.8 Flash o GPT-6 Luna:** responden la consulta protegida, según cuál elija la persona.
- **Qwen 2.5:** análisis y respuestas locales dentro del producto.
- **GLiNER2 Privacy Filter PII Multilingual (Fastino, Apache-2.0):** detección local opcional de datos personales.
- Completar con las demás herramientas que use el equipo.
