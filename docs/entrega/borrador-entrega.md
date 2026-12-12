# Borrador de entrega · Chat Seguro

> **Borrador antiguo.** La versión vigente son los PDF de esta misma carpeta. Si algo no coincide, valen los PDF.

Track 1 (Privacidad y datos personales) · camino **Construir** · Hackaconce 2026.
Lo que está entre `[corchetes]` lo debe completar el equipo con resultados reales. No lo inventes: el jurado puede preguntar.
No tengo la plantilla oficial de la hoja de riesgos del kit; este borrador sigue las cuatro preguntas de la sección 8.2 de las bases. Si la plantilla pide otro formato, se copia el contenido.

## 1. Descripción breve (máx. 100 palabras: 86)

Chat Seguro muestra, antes de enviar un mensaje a una IA, qué podría adivinar de ti aunque no escribas tu nombre ni tu RUT: comuna, trabajo, edad, enfermedad. Un modelo local, que corre en tu computador sin internet, detecta las pistas. Luego reemplaza lo que te identifica por alias, conserva lo clínico para que la respuesta sirva y repone tus datos solo en tu pantalla. Funciona con Claude, Gemini o ChatGPT, o responde sin internet. Es seudonimización, no anonimato, y lo decimos. Probado con perfiles ficticios.

## 2. Declaración de herramientas de IA (sección 9.1)

| Herramienta | Para qué se usó |
|---|---|
| Claude Code | Escribir y revisar el código, la guía de instalación y estos documentos. |
| Meshy AI | Generar el modelo 3D de la mascota. |
| Qwen 2.5 (7B, vía Ollama, local) | Dentro del producto: señalar fragmentos identificables, deducir pistas y responder sin internet. Nada sale del computador. |
| GLiNER2 Privacy Filter PII Multilingual (Fastino, Apache-2.0, local, opcional) | Dentro del producto: detectar nombres, organizaciones, ciudades y cargos. `[Indicar si quedó activado en la demo]` |
| Claude Haiku 5.5, Gemini 3.8 Flash o GPT-6 Luna | Dentro del producto: responden la consulta ya protegida, según cuál elija la persona. `[Indicar cuál se usó en la demo]` |

Material previo o de terceros: librerías públicas (FastAPI, Next.js, httpx y las del `requirements.txt` / `package.json`). `[Confirmar si algún integrante reutilizó código propio anterior; debe haber sido público antes del 1 de diciembre de 2026 y no ser el núcleo.]`

## 3. Hoja de riesgos

**Producto:** Chat Seguro. **Usuario:** una persona en Chile que quiere consultar a una IA por un tema de salud (por ejemplo, un examen o un remedio) sin exponerse más de lo necesario.

### ¿Quién podría salir dañado?
- **La propia persona usuaria,** si confía en que el mensaje protegido es anónimo y no lo es: una enfermedad rara o una combinación inusual de datos puede seguir identificándola.
- **Terceros que se mencionan en el mensaje** (familiares, médicos, vecinos), si el detector no los reconoce.
- **Personas sin un computador potente:** hoy el producto necesita una buena tarjeta de video para el modelo local, y no llega a quien solo tiene un celular.

### ¿Qué datos usa?
- **El mensaje original:** solo en la memoria del computador de la persona. No hay base de datos ni registro de mensajes.
- **El texto protegido:** sale a la IA que la persona elige (Anthropic, Google u OpenAI). **Incluye datos de salud,** porque se necesitan para una buena respuesta. Cada empresa los trata según sus términos.
- **Claves de API:** quedan en memoria hasta cerrar el backend, o en `backend/.env`, que está excluido de git.
- **Datos de prueba:** solo los tres perfiles ficticios del kit. Nunca datos reales.

### ¿Cómo se podría abusar de esto?
- **Perfilar a otra persona:** alguien podría pegar mensajes ajenos para ver qué se puede deducir de ellos. El producto no puntúa ni clasifica, no guarda nada y está pensado para que cada persona revise su propio mensaje, pero técnicamente puede usarse así. `[Decidir si se agrega una advertencia en la pantalla]`
- **Entregar una falsa sensación de seguridad:** que la persona envíe algo sensible porque «la herramienta lo protegió». Por eso la interfaz muestra lo que todavía se filtra tras proteger, y declara cuando funciona en modo básico (solo reglas).
- **Enviar el texto original por error:** la persona puede elegir enviar el original. Está permitido a propósito, pero la pantalla deja claro qué sale.
- **Usar la IA externa como consejo médico:** el producto no diagnostica ni indica dosis; el modelo local tiene instrucciones de no hacerlo y de derivar a urgencias (131) si hay síntomas graves.

### ¿Dónde falla?
Ver la lámina siguiente.

## 4. Lámina «Dónde falla nuestra solución»

**Título:** Dónde falla Chat Seguro

1. **Seudonimización, no anonimización.** Una enfermedad rara o una combinación inusual de datos puede seguir identificando a la persona, aunque se reemplacen los nombres.
2. **El modelo local pequeño deduce menos que uno grande.** Que no encuentre pistas no significa que no existan.
3. **Las reglas no cubren todo.** La lista de comunas no está completa, y sin Ollama solo actúan las reglas (la interfaz lo avisa).
4. **Los datos de salud sí salen** hacia la IA elegida, porque son necesarios para responder bien. Gemini en su versión gratuita puede usar lo enviado para mejorar sus productos.
5. **Medimos poco.** Primera prueba real, perfil «Ejemplo propio» (Qwen 2.5 7B, 100 % en la GPU): de 5 identificadores, protegió 4 (edad, institución, centro de salud y RUT) y conservó TSH y la dosis. **Se le escapó «inspectora»**: Qwen no la marcó. Lo corregimos con una regla fija para ocupaciones frecuentes, que nunca estará completa. `[Resultados de los 3 perfiles del kit y tiempo por mensaje: completar]`
6. **El espejo también se equivoca.** Con «entre 50 y 59 años» dedujo «adulta mayor» (en Chile son 60 o más) y, de «Liceo», «educadora» en vez de inspectora. Son conclusiones de un modelo de 7B: orientan, no son un veredicto.
7. **GLiNER2 no está validado en español chileno.** Su informe reconoce que marca de más los nombres, y no se probó con RUT ni comunas chilenas. `[Completar tras probar]`
8. **Aislar un hilo no borra el anterior.** La IA conserva lo que ya recibió, y la empresa podría relacionar ambos chats porque vienen de la misma cuenta. El resumen también puede omitir algo importante, por eso la persona lo revisa antes de enviarlo.

## 5. Guion de 3 minutos (sugerido)

| Tiempo | Qué mostrar |
|---|---|
| 0:00–0:25 | El problema: «Escribes tu diagnóstico a un chatbot sin tu nombre. ¿Es anónimo?» Pregunta del jurado. |
| 0:25–1:30 | **Demo en vivo:** perfil ficticio → «Revisar mensaje» → el espejo muestra lo que se deduce (comuna + trabajo + edad) → el mensaje protegido conserva TSH y dosis. |
| 1:30–2:00 | Envío a Claude y re-hidratación: la respuesta aparece con los datos reales solo en tu pantalla. |
| 2:00–2:20 | Apagar el wifi y «Responder aquí, sin internet»: nada sale del computador. |
| 2:20–3:00 | Dónde falla (lámina 5) y qué sigue. |

Plan B si la demo falla: video de 2 minutos grabado antes (opcional en la entrega, pero recomendable).

## 6. Pendientes antes de las 15:20

- [ ] Probar los 3 perfiles del kit con Qwen real y anotar aciertos, falsos positivos y tiempos.
- [ ] Completar los `[corchetes]` de este documento con esos resultados.
- [ ] Armar el PDF de 5 láminas, nombrado `NN-equipo.pdf`, con la plantilla de pitch del kit.
- [ ] Marcar la casilla de declaración de trabajo original, si el equipo está de acuerdo.
- [ ] Subir todo por el formulario de la organización y confirmar que el repositorio es accesible para el comité.
