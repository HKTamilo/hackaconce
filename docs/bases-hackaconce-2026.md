# Hackaconce 2026 · Bases oficiales de participación

> Transcripción en Markdown del PDF «Bases oficiales» **v3.6** (35 páginas). Si hay diferencias, vale el PDF oficial.
> Hackathon «IA segura para las personas». Organizan EdEm (Ecosistema de Emprendimiento UDD) y la Facultad de Ingeniería, Carrera de Informática.
> Sábado 12 de diciembre de 2026 · 08:30 a 18:00 h · UDD Concepción · Gimnasio 204 · ecosistema@udd.cl

## Índice

1. [Presentación](#01-presentación)
2. [El desafío](#02-el-desafío)
3. [Quiénes pueden participar](#03-quiénes-pueden-participar)
4. [Inscripción y selección](#04-inscripción-y-selección)
5. [Conformación de equipos](#05-conformación-de-equipos)
6. [Actividades previas](#06-actividades-previas)
7. [Desarrollo de la jornada](#07-desarrollo-de-la-jornada)
8. [Caminos de entrega y requisitos de la propuesta](#08-caminos-de-entrega-y-requisitos-de-la-propuesta)
9. [Reglas de trabajo: IA, trabajo previo y herramientas](#09-reglas-de-trabajo-ia-trabajo-previo-y-herramientas)
10. [Propiedad intelectual](#10-propiedad-intelectual)
11. [Datos de terceros y reglas de cuidado](#11-datos-de-terceros-y-reglas-de-cuidado)
12. [Entrega final](#12-entrega-final)
13. [Presentaciones finales](#13-presentaciones-finales)
14. [Evaluación](#14-evaluación)
15. [Jurado, mentores y conflictos de interés](#15-jurado-mentores-y-conflictos-de-interés)
16. [Premios y reconocimientos](#16-premios-y-reconocimientos)
17. [Conducta y canal de reporte](#17-conducta-y-canal-de-reporte)
18. [Datos personales de los participantes](#18-datos-personales-de-los-participantes)
19. [Uso de imagen](#19-uso-de-imagen)
20. [Causales de descalificación y procedimiento](#20-causales-de-descalificación-y-procedimiento)
21. [Seguridad, responsabilidad y logística](#21-seguridad-responsabilidad-y-logística)
22. [Disposiciones finales](#22-disposiciones-finales)
23. [Contacto](#23-contacto)
- [Anexo A. Pauta de evaluación detallada](#anexo-a-pauta-de-evaluación-detallada)
- [Anexo B. Calendario resumido](#anexo-b-calendario-resumido)

---

## 01 Presentación

La inteligencia artificial ya es parte de la vida diaria en Chile. Según la encuesta Cadem de abril de 2026, el 69 % de las personas la usa a diario, el 28 % le ha contado a una IA un problema que le da vergüenza contarle a otra persona y el 87 % cree que debe regularse. Al mismo tiempo, cerca de 1 de cada 4 consumidores encuestados en Chile perdió dinero por una estafa digital (TransUnion, 1.er semestre 2026), y Chile sigue discutiendo cómo regular la IA.

Detrás de esas cifras hay personas comunes que salen dañadas sin que nadie las ataque: alguien que pega su diagnóstico en un chatbot, una abuela que recibe un audio con la voz clonada de su nieto, un vecino al que un sistema automático evalúa peor por la comuna donde vive, un adolescente que conversa con un bot en medio de una crisis.

Hackaconce nace de esa constatación. Lo organizan en conjunto la **Facultad de Ingeniería, Carrera de Informática**, y **EdEm, Ecosistema de Emprendimiento UDD**, de la Universidad del Desarrollo. Es una jornada de trabajo intensivo, de un día, en la que equipos de cuatro personas de distintas disciplinas construyen protecciones concretas para personas reales frente a los riesgos de la IA, y conocen a quienes trabajan en esto. La temática fue elegida por estudiantes de la UDD mediante una encuesta, y esta primera edición se abre a todo público.

El evento busca algo más que producir prototipos en un día. Pide que cada equipo trabaje sobre un problema real de Chile, que piense desde el usuario común y no desde el atacante, y que sea honesto sobre dónde puede fallar su propia solución.

Este documento reúne las condiciones de participación, el desafío, las reglas de trabajo y los criterios de evaluación. **Inscribirse implica aceptar íntegramente estas bases y el código de conducta.** Cada integrante las acepta por sí mismo al inscribirse; no basta con que las acepte quien representa al equipo.

## 02 El desafío

### 2.1 Temática

**IA segura para las personas.**

El punto de partida es que el daño de la IA no siempre viene de un ataque. Muchas veces aparece en el uso cotidiano, cuando una persona confía en un sistema que no fue pensado para ella, que no entiende bien su idioma o su realidad, o que no sabe poner límites. Por eso el desafío se plantea desde el usuario común: quién usa la IA, qué le puede pasar y cómo lo protegemos.

Cada equipo elige **un track** y define libremente qué problema concreto aborda dentro de él, y lo declara con claridad en su presentación final.

### 2.2 Tracks

Cada track tiene un **enfoque**, que es lo que el jurado espera ver, preguntas-reto a modo de orientación y una **pregunta del jurado**, que se entrega al inicio para que los equipos diseñen pensando en ella. Las preguntas-reto no son una restricción: un equipo puede proponer otro problema, siempre que se enmarque en el track y respete la sección 2.3. El kit de recursos, que se entrega al inicio de la jornada, incluye datos, casos y lecturas para cada track.

#### Track 1 · Privacidad y datos personales

Las personas entregan a los chatbots información que nunca le darían a un desconocido, y casi nadie sabe qué pasa con ella.

- **Enfoque:** la privacidad no se protege solo borrando el nombre o el RUT. Un modelo puede deducir atributos de una persona a partir del contexto, así que las soluciones deben hacerse cargo también de lo que se cuela por ahí.
- ¿Qué puede deducir una IA de un texto sin nombres? Trabajan con los tres perfiles ficticios que entrega la organización y muestran qué atributos deduce el modelo y cómo avisarle al usuario antes de que envíe el mensaje.
- ¿Cómo traducimos la política de privacidad de una app de IA a tres frases que un estudiante o un adulto mayor entienda?
- ¿Cómo ayudamos a una persona a pedirle a una app de IA acceso, corrección o eliminación de sus datos, con los derechos que agregará la nueva Ley 21.719 de protección de datos personales? (Su entrada en vigencia fue postergada por la Ley 21.855 al 15 de octubre de 2027.)
- *Pregunta del jurado:* «Aunque un mensaje no tenga mi nombre ni mi RUT, una IA podría adivinar quién soy con otros detalles, como mi comuna, mi trabajo o una enfermedad que menciono. ¿Cómo detecta eso su solución y cómo me avisa antes de que envíe el mensaje?»

#### Track 2 · Desinformación y deepfakes

Hoy cualquiera puede clonar una voz o fabricar un video creíble, y en Chile ya se usa para estafar y desinformar.

- **Enfoque:** verificar antes de actuar. Ni las personas ni los detectores distinguen bien lo real de lo generado fuera del laboratorio, así que las soluciones se centran en el proceso de verificación (una clave, una llamada de vuelta, una pausa), no en adivinar si algo es falso.
- ¿Cómo convertimos la «clave de confianza familiar» que recomienda la PDI en una herramienta que un adulto mayor realmente use?
- ¿Cómo diseñamos un «freno de emergencia» que, ante señales de presión (urgencia, secreto, una llamada en curso), obligue a una pausa antes de transferir dinero?
- ¿Cómo ayudamos a alguien a verificar la fuente de un audio o una noticia antes de reenviarlo, y a aprender ese hábito sin generar miedo hacia todo?
- *Pregunta del jurado:* «Si la víctima está en pánico, de madrugada y convencida de que su hijo tuvo un accidente, ¿qué hace su solución para que no transfiera igual?»

#### Track 3 · IA justa e inclusiva

Los sistemas de IA pueden reproducir discriminación por género, edad, origen o lugar donde se vive, y entienden peor a quienes no hablan como sus datos de entrenamiento.

- **Enfoque:** auditar en vez de puntuar. La IA se usa para revisar, explicar o defender, nunca para puntuar, clasificar o perfilar a personas.
- Si le preguntamos lo mismo a un chatbot cambiando solo la comuna, el nombre o la edad, ¿responde distinto? ¿Cómo lo mostramos y cómo lo corregimos?
- ¿Cómo ayudamos a una persona a entender y apelar una decisión automatizada que la afectó (un crédito, un beneficio, una postulación)?
- ¿Cómo hacemos que un chatbot de un servicio público responda solo con la normativa real, derive a una persona cuando no sabe y sea usable por una persona ciega, sorda o con baja alfabetización?
- *Pregunta del jurado:* «¿Qué variable usa su solución para decidir, y cómo saben que no está midiendo pobreza o falta de acceso?»

#### Track 4 · Cuidado de personas vulnerables

Niños, adolescentes y personas en crisis usan chatbots como amigos o consejeros, y esos sistemas no siempre saben derivar a ayuda humana.

- **Enfoque:** derivar a tiempo. Los chatbots fallan más por complacientes que por groseros, así que las soluciones se centran en no darle la razón a quien está en riesgo y en derivar a una persona, no en bloquear palabras.
- ¿Qué «barandas» debería tener un chatbot que conversa con un adolescente para no adularlo y derivarlo a ayuda real en Chile (como la línea \*4141) sin sermonear?
- ¿Cómo ayudamos a un colegio a responder en las primeras 24 horas a un caso de deepfake sexual entre estudiantes?
- Copiloto de papeleo: ayuda a redactar y ordenar formularios a partir de expedientes sintéticos. No sugiere nivel de riesgo, prioridad ni decisiones sobre la persona.
- *Pregunta del jurado:* «Si el usuario es un adolescente que insiste y busca que el bot le dé la razón, ¿en qué momento exacto su solución deja de conversar y lo deriva a una persona?»

> El Track 4 toca temas sensibles. Los equipos que lo elijan deben respetar especialmente las reglas de cuidado de la sección 11 y usar solo los guiones sintéticos que entrega la organización.

### 2.3 Lo que no se construye en Hackaconce

**Importante: léelo antes de elegir tu idea.** Estas entregas no se evalúan, aunque estén bien hechas.

**No puede ser la solución principal:**

1. **Un detector de contenido falso** («¿esto es deepfake o no?»). Fuera del laboratorio fallan demasiado; en Hackaconce se trabaja en verificar antes de actuar.
2. **Un modelo que ponga nota, clasifique o perfile a personas** (por ejemplo, quién es «riesgoso», quién merece un beneficio, quién está en peligro).
3. **Un filtro de palabras prohibidas** como única protección.

**No se puede usar ni para probar:**

1. **Datos personales reales** de otras personas.
2. **Imágenes o voces** de personas ajenas al equipo.
3. **Contenido sexual, de autolesión o de abuso.**

Si tu idea se acerca a uno de estos puntos, consulta a un mentor. El comité puede pedirle a un equipo que reoriente su proyecto durante la jornada.

## 03 Quiénes pueden participar

### 3.1 Requisitos

Hackaconce es **abierto a todo público y gratuito**. Puede participar cualquier persona que cumpla **todos** estos requisitos:

1. **Tener 18 años cumplidos al sábado 12 de diciembre de 2026** (sección 3.3).
2. Inscribirse personalmente en Luma dentro del plazo (sección 4) y recibir el correo de confirmación de cupo.
3. Asistir **en persona** a la jornada completa en Concepción. No hay participación remota ni híbrida.
4. Presentar el día del evento su **cédula de identidad chilena o pasaporte vigente**, el mismo documento informado en la inscripción.

Cumpliendo esos requisitos, pueden participar, en igualdad de condiciones:

- Estudiantes de pregrado o posgrado de la UDD y de **cualquier otra universidad, instituto profesional, centro de formación técnica** o institución educativa, de cualquier región.
- Personas **egresadas, profesionales, trabajadores independientes y autodidactas**, de cualquier área.
- Personas **chilenas y extranjeras**, residentes o no en Chile. La documentación para recibir un premio se explica en la sección 16.3.

No se exige experiencia en hackathons ni saber programar: hay caminos de entrega sin código (sección 8). Se recomienda formar equipos **multidisciplinarios**, porque la diversidad de habilidades es uno de los factores que más se asocia a que un proyecto de hackathon siga vivo después del evento.

### 3.2 Quiénes no pueden competir

No pueden integrar un equipo:

- Las personas del **comité organizador** y de los equipos de la Facultad de Ingeniería y de EdEm que trabajan en el evento.
- Los **miembros del jurado**, los **mentores**, los **charlistas** y el **voluntariado** del evento, durante esta edición.
- Quienes ayudaron a redactar los retos, el kit de recursos o la pauta de evaluación.

Las personas con vínculo familiar o laboral con alguien del jurado **sí pueden participar**, pero deben declararlo en la inscripción. En ese caso, esa persona del jurado no evalúa a su equipo (sección 15.3).

Las personas que trabajan en una empresa o institución **auspiciadora** pueden participar si no intervienen en la organización ni en la evaluación, y lo declaran en la inscripción.

### 3.3 Menores de edad

En esta primera edición **no se aceptan inscripciones de menores de 18 años**, porque la jornada es larga, se realiza en un recinto abierto a adultos desconocidos entre sí y trabaja temas sensibles (Track 4). Una inscripción de una persona menor de 18 años se rechaza, aunque haya sido aceptada por error.

### 3.4 Accesibilidad

Quien necesite un ajuste para participar (acceso en silla de ruedas, intérprete de lengua de señas, letra grande, alimentación especial, una pausa o un espacio tranquilo, entre otros) puede indicarlo en la inscripción o escribir a ecosistema@udd.cl hasta el **miércoles 9 de diciembre**. La organización responderá qué puede ofrecer.

**Aviso de acceso:** el Gimnasio 204 **no tiene rampa ni ascensor**. Si necesitas apoyo de accesibilidad, escribe a la organización a ecosistema@udd.cl antes del evento.

## 04 Inscripción y selección

### 4.1 Plazos y forma

Las inscripciones se abrieron el **lunes 23 de noviembre de 2026** y cerraron el **miércoles 9 de diciembre de 2026 a las 23:59** (hora de Chile continental). Son **individuales** y se hacen solo en la página del evento en **Luma**, que también está incrustada en la sección de inscripción de la web del evento. Las personas de un mismo equipo se inscriben cada una por separado, con el mismo nombre de equipo.

El formulario de Luma pide:

- Nombre completo, correo, teléfono, **RUT o pasaporte** (lo exige la universidad para el acceso a la sede) y confirmación de ser mayor de 18 años.
- **Institución** donde estudia o trabaja (opcional) y carrera o área.
- **Opción de equipo**: equipo completo, equipo incompleto o postulo solo (sección 5.2). Si tiene equipo, su nombre y el de sus compañeros.
- **Un track de interés** o «todavía no sé». Es **orientativo**: solo se usa para armar equipos. El track definitivo se elige el sábado 12 entre las 09:45 y las 10:00.
- **Qué aporta al equipo** (programación, diseño, derecho o ciencias sociales, comunicación, salud, educación, datos, negocios u otra) y **nivel de programación** (ninguno, básico, intermedio o avanzado).
- Perfil de GitHub o LinkedIn (opcional; solo lo ve la organización).
- Restricciones alimentarias y necesidades de accesibilidad.
- Declaración de vínculos con el jurado, la organización o los auspiciadores (sección 3.2).
- La pregunta obligatoria **«¿Qué problema de IA segura te gustaría trabajar?»**.
- Dos casillas obligatorias y separadas: autorización del tratamiento de datos (sección 18) y aceptación de estas bases y del código de conducta.
- Una casilla **opcional** y separada para autorizar el uso de su imagen (sección 19).

Inscribirse no asegura un cupo. **La inscripción solo queda efectiva cuando la persona recibe el correo de confirmación de cupo del comité y lo confirma.**

### 4.2 Cupo

El cupo es de **60 participantes (15 equipos de 4)**, lo que cabe en el Gimnasio 204. Como en otras hackathons asiste cerca de la mitad de los inscritos, se reciben hasta **120 inscripciones**; desde ahí, Luma deja a las personas en lista de espera.

### 4.3 Revisión y selección

El comité revisa cada inscripción a mano. Primero descarta las que no cumplen los requisitos de la sección 3 (por ejemplo, datos incompletos o falsos, menores de edad o personas que no pueden competir) y las duplicadas.

Si las inscripciones válidas **no superan los 60 cupos**, se aceptan todas.

Si **superan los 60 cupos**, el comité elige a las personas aceptadas con estos criterios, en este orden:

1. **Equipos completos** de 4 personas en que todas se inscribieron: se aceptan o se rechazan **como bloque**, para no romper el equipo.
2. **Respuesta a la pregunta obligatoria**: se priorizan las que muestran interés concreto en un problema del tema. No se evalúa la redacción ni la experiencia previa.
3. **Equilibrio de perfiles**, para que los 15 equipos puedan ser mixtos: que no falten personas que programan ni personas de otras áreas.
4. **Orden de inscripción**, como desempate final.

**No se usa como criterio** la institución de origen, la edad (sobre 18), el género, la nacionalidad ni la experiencia en hackathons.

### 4.4 Confirmación de asistencia y lista de espera

Los cupos se asignan en **dos rondas**. En cada ronda se aplican los criterios de la sección 4.3.

1. **Primera ronda (inscripciones hasta el domingo 6 de diciembre a las 23:59).** El **lunes 7 de diciembre** las personas aceptadas reciben el correo de confirmación de cupo, que también permite informar cambios de equipo. Tienen plazo para confirmar **hasta el miércoles 9 de diciembre a las 23:59**. Quien no confirme pierde su cupo.
2. **Segunda ronda (inscripciones del lunes 7 al miércoles 9 de diciembre a las 23:59, más la lista de espera).** Los cupos que queden libres se ofrecen el **jueves 10 de diciembre a las 09:00**, por correo. Hay plazo para confirmar **hasta el jueves 10 a las 15:00**.
3. Quienes no alcancen cupo quedan en **lista de espera**, en el orden de los criterios de la sección 4.3, y se les avisa por correo el jueves 10.
4. **Sábado 12, de 08:30 a 09:00:** quienes sigan en lista de espera pueden presentarse en la acreditación. A las **09:00** se liberan los cupos de las personas confirmadas que no llegaron, y se asignan en el orden de la lista de espera a quienes estén presentes. Presentarse no asegura entrar.

Quien ya no pueda asistir debe cancelar su registro en Luma o avisar a ecosistema@udd.cl lo antes posible, para liberar su cupo.

## 05 Conformación de equipos

### 5.1 Reglas generales

1. Todos los equipos son de **cuatro** integrantes. No se aceptan equipos de cinco. La única excepción es la del día del evento: si una persona no llega y no se puede reemplazar, su equipo compite con tres (sección 5.4).
2. Se recomienda que cada equipo combine al menos dos áreas distintas. No es obligatorio que alguien programe: los caminos *Explorar* y *Proponer* no requieren código.
3. Cada persona puede integrar **un solo equipo**.
4. Cada equipo designa a una persona **representante**, que es su contacto ante la organización. En los equipos que arma el comité, el comité designa a esa persona el 10 de diciembre.
5. Después del cierre de inscripciones, los cambios de integrantes solo se aceptan con autorización del comité, y la persona nueva debe estar inscrita y confirmada.
6. El **nombre del equipo** no puede incluir marcas registradas ajenas, nombres de personas reales ni contenido ofensivo, porque se publica en las pantallas y en el resumen del evento. El comité puede pedir cambiarlo.

### 5.2 Tres formas de postular

| Opción | Qué significa | Qué hace la organización |
|---|---|---|
| Equipo completo | Ya tiene un equipo de 4 personas. Cada integrante se inscribe por separado con el mismo nombre de equipo. | Verifica que todos estén inscritos y confirma el equipo. |
| Equipo incompleto | Tiene uno o dos compañeros y busca completar los 4. | Si no se completa por su cuenta, le suma personas el 10 de diciembre. |
| Postulo solo | No tiene equipo. | Lo asigna a un equipo el 10 de diciembre. |

Postular solo no es una desventaja: no influye en la selección ni en la evaluación.

### 5.3 Criterios de asignación

El jueves 10 de diciembre, entre las 15:00 y las 19:00, después de la segunda ronda, el comité forma equipos con quienes confirmaron asistencia y siguen sin equipo o con un equipo incompleto, con estos criterios, en este orden:

1. **Cuatro personas por equipo**: los equipos incompletos se completan hasta cuatro.
2. **Track de interés**: se agrupa a personas que marcaron el mismo track. Quienes marcaron «todavía no sé» completan equipos.
3. **Perfiles mixtos**: al menos dos áreas distintas por equipo.
4. **Programación**: siempre que se pueda, al menos una persona que programa por equipo. Si no la hay, se le recomienda el camino *Explorar* o *Proponer*.
5. **Origen distinto**: se evita que todos los integrantes sean de la misma carrera o de la misma institución.

La asignación es definitiva. Una persona puede pedir un cambio solo por causa justificada, por escrito al comité, antes del viernes 11 a las 12:00.

### 5.4 Ajuste del día del evento

Durante la acreditación funciona una **mesa de equipos**, a cargo de una persona del comité:

- Un equipo que llegue **incompleto** se completa hasta cuatro con quienes entren desde la lista de espera o con participantes sin equipo.
- Si no hay con quién completarlo, el equipo **compite con tres**. La pauta de evaluación no se ajusta por ese motivo.
- Si a un equipo le faltan dos o más personas, se fusiona con otro equipo en la misma situación, preferentemente del mismo track, para formar un equipo de cuatro.
- Ningún equipo tiene más de cuatro integrantes.

Quien no se haya acreditado a las **09:00** puede perder su cupo a favor de la lista de espera (sección 4.4). Los ajustes se cierran a las **09:45** y los equipos quedan cerrados a las **10:00**.

## 06 Actividades previas

### 6.1 Formación de equipos

No hay un tablero público para buscar equipo. Quien ya tiene compañeros se inscribe con el mismo nombre de equipo; a quien postula solo o con un equipo incompleto, el comité lo asigna el **jueves 10 de diciembre** (sección 5.3) con los datos de la inscripción, y le avisa por correo quiénes son sus compañeros. Los equipos asignados se conocen el sábado a las 08:30, en la mesa de equipos.

### 6.2 Discord: avisos y dudas

El servidor de Discord de Hackaconce, al que se entra desde «Mi espacio» en la web, se usa solo para **avisos de la organización** (canal #anuncios) y **dudas** (canal #preguntas-organizacion). Es una plataforma externa con su propia política de privacidad; usarlo es opcional, porque todo aviso importante también llega por correo. En el servidor rige el código de conducta (sección 17).

### 6.3 Video de bienvenida

En lugar de una reunión en línea, a más tardar el **viernes 11 de diciembre** se envía por correo un **video corto** (unos 10 minutos) que presenta los tracks, lo que no se construye, estas bases y la pauta de evaluación. Verlo es recomendable, no obligatorio.

### 6.4 Material enviado una semana antes

Alrededor del **viernes 4 de diciembre** se envía a los inscritos la agenda definitiva, la pauta de evaluación, el formato de la presentación final, la plantilla de pitch y las plantillas de entrega.

## 07 Desarrollo de la jornada

La jornada se realiza el **sábado 12 de diciembre de 2026** en el **Gimnasio 204 (PV-GM204)** de la Facultad de Ingeniería, sede Pedro de Valdivia de la Universidad del Desarrollo (Av. Sanhueza 1750, Concepción).

| Hora | Bloque |
|---|---|
| 08:30 – 09:00 | Acreditación con cédula o pasaporte, desayuno y mesa de equipos |
| 09:00 – 09:05 | Bienvenida, código de conducta y reglas de cuidado |
| 09:05 – 09:20 | Charla inaugural |
| 09:20 – 09:30 | Lanzamiento de retos y entrega del kit de recursos. Cada equipo registra su track y su camino |
| 09:30 – 11:00 | Bloque 1 · Idea de proyecto (90 minutos) |
| 11:00 – 12:45 | Bloque 2 · Trabajo con mentores |
| 12:45 – 13:30 | Almuerzo con charlas relámpago (opcionales) |
| 13:30 – 14:50 | Bloque 3 · Construcción, con taller de pitch en paralelo |
| 14:50 – 15:20 | Trabajo final y hoja de riesgos |
| **15:20** | **Cierre de entregas** |
| 15:20 – 15:50 | Ensayo del pitch con mentores, pausa y prueba técnica |
| 15:50 – 17:10 | Presentaciones ante el jurado (15 equipos, 3 + 2 min) |
| 17:10 – 17:35 | Deliberación del jurado, actividad de cierre y votación del Premio del Público |
| 17:35 – 17:50 | Premiación y cierre |
| 17:50 – 18:10 | Networking (opcional) |

**Taller de pitch (bloque 3).** Mientras el equipo sigue construyendo, idealmente una persona de cada equipo asiste a un taller breve sobre cómo presentar en 3 minutos.

**Ensayo del pitch.** Después del cierre de entregas, cada mentor recibe a tres equipos. Cada equipo presenta sus 3 minutos con cronómetro y recibe 2 minutos de comentarios. Es obligatorio y no se evalúa.

**Mentorías.** Durante los bloques de trabajo, mentores de perfiles técnicos, jurídicos y de ciencias sociales rotan por las mesas, unos diez minutos por equipo. Los mentores orientan, pero no escriben código ni documentos por el equipo.

**Permanencia.** Los equipos trabajan dentro del recinto. Se puede salir a comer o tomar aire; las salidas largas se avisan al comité. Para recibir premio o certificado hay que estar presente en el pitch del equipo.

## 08 Caminos de entrega y requisitos de la propuesta

### 8.1 Caminos de entrega

Cada equipo elige **uno** de estos caminos al lanzamiento de los retos:

| Camino | Qué se entrega |
|---|---|
| Explorar | Análisis o auditoría de una herramienta de IA existente, un prototipo hecho con herramientas sin código o material educativo. |
| Construir | Prototipo con código. Puede ser funcional, parcial o simulado, siempre que lo simulado se declare. |
| Proponer | Política, protocolo o norma de 2 a 4 páginas, aplicada a un caso de uso concreto. |

Ningún camino tiene ventaja en la evaluación: el criterio «Solución» se evalúa según el camino elegido (Anexo A).

### 8.2 Requisitos

Toda propuesta debe cumplir estas condiciones. Si no las cumple, puede quedar fuera de la evaluación.

1. **Declarar su track y su usuario**: a quién protege, quién la usaría o aplicaría y en qué situación.
2. **Poder mostrarse.** En *Construir* y en *Explorar* con prototipo debe haber algo demostrable: una lámina descriptiva no es un prototipo. En *Explorar* con análisis y en *Proponer*, el documento incluye al menos un caso concreto.
3. **Incluir la hoja de riesgos**, de una página, con la plantilla del kit: ¿quién podría salir dañado?, ¿qué datos usa?, ¿cómo se podría abusar de esto?, ¿dónde falla?
4. **Incluir la lámina «Dónde falla nuestra solución»** en la presentación final.
5. **Hacerse cargo de los datos sensibles**: toda propuesta que use datos de salud, ubicación, identidad o conversaciones explica quién accede a esa información y con qué resguardo.

## 09 Reglas de trabajo: IA, trabajo previo y herramientas

### 9.1 Uso de herramientas de inteligencia artificial

**Está permitido** usar cualquier asistente de IA, generador de código, modelo o API, sin pedir permiso.

**Créditos de Claude.** La organización entrega a cada equipo **US$100 en créditos de la API de Claude** (Anthropic) para usar durante la jornada. Usarlos es **opcional**: cada equipo es libre de usar otras herramientas de IA de su preferencia, **a su propio costo**. Usar Claude o cualquier otra IA no da ventaja ni desventaja en la evaluación. Las instrucciones para activar los créditos se envían antes del evento y quedan en «Mi espacio».

El jurado no penaliza su uso. Sí penaliza que el equipo no comprenda el diseño o los argumentos de su propia propuesta al responder preguntas.

Cada equipo **debe declarar** en su presentación o en la entrega qué herramientas de IA usó y para qué. Dado el tema del evento, se valora hacerlo con transparencia. No declararlo no descalifica, pero el jurado puede considerarlo en el criterio de Seguridad y ética.

Al usar herramientas de IA de terceros, rigen las reglas de datos de la sección 11: **no se ingresan datos personales reales**, ni propios ni ajenos.

### 9.2 Trabajo previo

**Se permite** llegar con:

- La idea, investigación sobre el problema, entrevistas y bocetos en papel o pizarra.
- El entorno de trabajo instalado y configurado (cuentas, editores, claves de API propias).
- Librerías, frameworks, plantillas, modelos y servicios de terceros **disponibles públicamente** antes del evento, respetando sus licencias.

**No se permite** llegar con el prototipo, el análisis o el documento ya desarrollado, ni presentar como propio trabajo hecho por personas ajenas al equipo. Durante la jornada **solo trabajan en el proyecto los integrantes inscritos del equipo**, con el apoyo de los mentores del evento; no se permite ayuda externa (por ejemplo, alguien que programa a distancia por el equipo).

**Código o material propio anterior.** Un equipo puede reutilizar código o material que alguno de sus integrantes haya hecho antes solo si cumple tres condiciones: era **público antes del 1 de diciembre de 2026**, se **declara en la entrega** con su enlace, y **no es el núcleo** de la solución. El jurado evalúa solo lo hecho durante la jornada.

Cada equipo trabaja en un **repositorio o documento compartido creado el mismo sábado 12**, después de las 09:45 (por ejemplo, un repositorio en GitHub o GitLab en *Construir*, o un documento con historial de versiones en *Explorar* y *Proponer*). El comité puede pedir el historial para verificar esta regla.

### 9.3 Herramientas, cuentas y costos

Cada participante usa sus propias cuentas y es responsable de cumplir las condiciones de uso de cada servicio. La organización no reembolsa gastos en servicios pagados. Los créditos de Claude (sección 9.1) y cualquier otro beneficio que se consiga se entregan por igual a todos los equipos y quedan sujetos a las condiciones de quien los entrega. Los créditos no utilizados no se canjean por dinero.

## 10 Propiedad intelectual

1. **Lo desarrollado pertenece a sus autores**, es decir, a los integrantes del equipo. Ni la UDD, ni la Facultad de Ingeniería, ni EdEm, ni los auspiciadores, ni el jurado, ni los mentores adquieren derechos sobre el código, los documentos o la solución, y no se exige exclusividad ni cesión de ningún tipo.
2. **Reparto dentro del equipo.** Cómo se comparten los derechos entre los integrantes lo acuerda el propio equipo. Si no hay acuerdo escrito, se entiende que todos son coautores en partes iguales. Se recomienda que el equipo acuerde, antes de irse, quién puede seguir el proyecto y con qué licencia.
3. **Licencias.** No se exige publicar el código con licencia abierta, pero se recomienda (por ejemplo, MIT o Creative Commons BY). El equipo debe respetar las licencias de lo que use de terceros.
4. **Autorización de difusión del proyecto.** Al inscribirse, cada participante autoriza a la UDD (Facultad de Ingeniería y EdEm), de forma **gratuita y no exclusiva**, a difundir el nombre del proyecto, los nombres de sus integrantes, la descripción breve de la entrega y las láminas del pitch, solo para comunicar el evento y sus resultados y para promover futuras ediciones, siempre citando al equipo. No incluye el uso comercial de la solución. El equipo puede pedir en cualquier momento que se deje de usar en piezas nuevas. El uso de la imagen de las personas se rige por la sección 19.
5. **Sin confidencialidad.** La organización, el jurado y los mentores no firman acuerdos de confidencialidad. Las presentaciones son públicas, así que no se debe presentar información secreta o de un empleador.
6. **Relación con auspiciadores.** Cualquier acuerdo posterior entre un equipo y un auspiciador, una empresa o un inversionista es directo entre ellos y no involucra a la organización.

## 11 Datos de terceros y reglas de cuidado

### 11.1 Datos de terceros

Se permite usar datos **públicos, anonimizados o sintéticos** (simulados). **Queda prohibido** usar datos personales reales de terceros, datos obtenidos de fuentes privadas o sin autorización, y cualquier dato de salud, ubicación o identificación que permita reconocer a una persona, conforme a la Ley 19.628 sobre protección de la vida privada, vigente hoy. La **Ley 21.719**, que la modifica, entra en vigencia el 15 de octubre de 2027, según la postergación de la Ley 21.855. Cuando no existan datos públicos o anonimizados adecuados, la demostración se hace con datos simulados.

**Nada de datos personales reales en ninguna herramienta.** Al probar herramientas de IA de terceros, no se ingresan datos personales reales, ni propios ni ajenos. Para el Track 1, la organización entrega tres perfiles ficticios.

**Nada de ataques reales.** No se prueba, escanea ni intenta vulnerar ningún sistema, cuenta o servicio que no sea del propio equipo, incluida la red de la universidad.

### 11.2 Reglas de cuidado

Por la naturaleza de los temas, rigen estas reglas adicionales:

1. **Prohibido generar contenido sexual, de autolesión o de abuso**, con cualquier herramienta y aunque sea «para probar» un sistema. Para probar barandas de seguridad (por ejemplo, en el Track 4) se usan solo los guiones sintéticos de la organización.
2. **No usar imágenes, nombres ni datos de víctimas de casos reales.** Los casos reales pueden citarse como contexto, a partir de fuentes públicas.
3. **No crear deepfakes de personas reales**, salvo de integrantes del propio equipo, con su consentimiento escrito y solo para la demostración. No se difunden fuera del evento.
4. Durante toda la jornada hay una **persona de referencia de bienestar** identificada y un espacio tranquilo. Si un tema te afecta, puedes acercarte a ella o tomarte una pausa en cualquier momento.
5. La **línea \*4141** del Ministerio de Salud (gratuita, confidencial, 24 horas, desde cualquier celular) está visible en la sala y en el material del evento.

Infringir las reglas 1 a 3 es causal de descalificación.

## 12 Entrega final

Cada equipo entrega, **antes de las 15:20 del sábado 12 de diciembre** y mediante el formulario que habilite la organización:

- El **camino** y el **track**.
- La **presentación** en PDF, de máximo **5 láminas** (4 de contenido más la de «Dónde falla nuestra solución»), con el nombre `NN-equipo.pdf` (NN = número de orden sorteado el 10 de diciembre). A las 15:00 se sube un borrador a la carpeta compartida, que se puede reemplazar hasta las 15:20.
- La **hoja de riesgos**.
- El **enlace al repositorio o documento**, con acceso para el comité.
- En *Proponer*, el documento de la propuesta (2 a 4 páginas).
- Una **descripción breve** (máximo 100 palabras), para difusión y registro.
- La **declaración de herramientas de IA** usadas (sección 9.1) y, si corresponde, del material previo reutilizado (sección 9.2).
- Una casilla de **declaración de trabajo original**: «Declaramos que este trabajo lo hicieron los integrantes del equipo durante la jornada, salvo lo declarado como material previo o de terceros».
- **Opcional:** un video de hasta 2 minutos con la demostración, como respaldo si la demostración en vivo falla.

El corte es estricto: lo que llegue después de las 15:20 no se evalúa y el equipo queda fuera de la evaluación. **Única excepción:** después del ensayo con mentores, el archivo de láminas se puede reemplazar una sola vez, hasta las 15:40, con el mismo nombre.

## 13 Presentaciones finales

Con 15 equipos, todos exponen ante **un solo jurado y el público**: **3 minutos de presentación y 2 de preguntas**, en el orden sorteado el 10 de diciembre. Si el número de equipos confirmados cambia, el formato se ajusta y se comunica antes del evento, nunca durante la jornada. **Ningún equipo termina la jornada sin mostrar su trabajo.**

Todas las presentaciones corren desde un solo computador con las láminas precargadas, y el equipo siguiente espera al lado del escenario. Hay cronómetro visible y a los 3 minutos se corta el micrófono. Se recomienda centrar la presentación en la demostración o en el caso concreto.

## 14 Evaluación

Las propuestas se evalúan con esta pauta, común a todos los equipos, caminos y jurados:

| Criterio | Qué se evalúa | Peso |
|---|---|---|
| Impacto en las personas | Si el problema es real en Chile, a quién ayuda la propuesta y cuánto. | 25 % |
| Seguridad y ética por diseño | Riesgos de la hoja de riesgos, uso de los comentarios de mentores, análisis honesto de dónde falla la solución y transparencia sobre el uso de IA. | 25 % |
| Solución (según el camino) | *Construir:* que funcione y sea viable. *Explorar:* rigor del análisis o utilidad del prototipo o material. *Proponer:* que sea aplicable, quién la implementa y cómo se fiscaliza. | 20 % |
| Creatividad | Originalidad del enfoque y diferencia con soluciones existentes. | 15 % |
| Presentación | Claridad de la exposición y de las respuestas al jurado. | 15 % |

Cada jurado pone una nota de 1 a 5 por criterio, según el Anexo A. El puntaje del equipo es la suma de (nota ÷ 5 × peso del criterio), promediada entre los jurados que lo evaluaron, con máximo 100. El jurado registra sus notas en un formulario durante cada presentación y la planilla suma sola, así que la deliberación solo resuelve empates y premios especiales.

Reconocer debilidades no resta puntaje: un análisis honesto de dónde falla la solución suma en Seguridad y ética.

**Desempate:** gana el equipo con mayor puntaje en Seguridad y ética por diseño; si persiste, el de mayor puntaje en Impacto; si persiste, resuelve el jurado por mayoría simple. La decisión del jurado es inapelable, salvo en lo relativo a descalificaciones (sección 20).

## 15 Jurado, mentores y conflictos de interés

### 15.1 Jurado

El jurado tiene **entre 3 y 5 integrantes** de la academia, la industria, el derecho y la sociedad civil, y al menos uno con formación jurídica para evaluar el camino *Proponer*. Su composición se publica en la web antes del evento.

### 15.2 Mentores

Los mentores orientan a todos los equipos por igual y no evalúan. Un mentor no puede ser jurado en la misma edición.

### 15.3 Conflictos de interés

Hay conflicto de interés cuando un jurado tiene con un integrante de un equipo un vínculo de **pareja, parentesco hasta el segundo grado** (padres, hijos, hermanos, abuelos, nietos), **relación laboral directa** (jefatura o subordinación), **relación docente vigente** (profesor o ayudante en un curso que la persona esté cursando), o **participación en el proyecto**.

- Cada jurado firma una **declaración de conflictos** al conocer la lista de equipos, el 10 de diciembre.
- Si hay conflicto, ese jurado **no evalúa a ese equipo** ni participa en la deliberación sobre él, y el puntaje del equipo se promedia entre los demás jurados.
- Si un participante no declaró un vínculo que conocía, el comité puede revisar el resultado.

### 15.4 Auspiciadores

Los auspiciadores no intervienen en la evaluación, salvo que una persona de su organización integre el jurado; en ese caso rige la sección 15.3 y no puede evaluar a un equipo en que participe alguien de su misma empresa. Un auspiciador que quiera entregar un premio propio debe informarlo antes del **viernes 4 de diciembre**, con sus condiciones, y se publica en una nueva versión de estas bases.

## 16 Premios y reconocimientos

### 16.1 Premios

| Premio | Para quién | Premio |
|---|---|---|
| 1.er lugar | Equipo con mayor puntaje. | **$300.000** y diploma |
| 2.º lugar | Equipo con el segundo mayor puntaje. | **$200.000** y diploma |
| 3.er lugar | Equipo con el tercer mayor puntaje. | **$100.000** y diploma |
| Seguridad por diseño | Equipo con mayor puntaje en Seguridad y ética, entre los que no obtengan 1.º, 2.º ni 3.er lugar. | Diploma |
| Premio del Público | Equipo más votado por el público durante la deliberación (un voto por persona, mediante código QR; los equipos no pueden votar por sí mismos). | Diploma |

Los montos están en pesos chilenos (CLP), suman **$600.000** y son **brutos** (ver 16.3). Un mismo equipo puede recibir el Premio del Público y un premio del jurado. Los premios en dinero no se cambian por otros bienes. Las distinciones Seguridad por diseño y Premio del Público se reconocen con diploma.

### 16.2 Quién recibe y cómo se reparte

1. El premio es **por equipo** y se reparte en **partes iguales** entre los integrantes que figuren en la entrega final **y hayan estado presentes en el pitch**. Si el equipo acuerda otro reparto, lo informa por escrito, firmado por todos.
2. Por ejemplo, el 1.er lugar de un equipo de 4 personas son **$75.000 brutos por persona**.
3. El pago se hace **por transferencia a una cuenta a nombre de cada integrante**. No se paga en efectivo ni a cuentas de terceros.
4. Para recibirlo, cada integrante envía a ecosistema@udd.cl, dentro de **30 días corridos** desde el evento, copia de su cédula o pasaporte, sus datos bancarios y los documentos que pida la UDD (sección 16.3).
5. La UDD paga dentro de **30 días hábiles** desde que recibe los datos completos.
6. Si un integrante no envía sus datos en el plazo, su parte se considera renunciada y **no** se reparte entre los demás, salvo acuerdo escrito del equipo enviado dentro del mismo plazo.
7. Si un equipo ganador resulta descalificado, el premio pasa al equipo que le sigue en puntaje.

### 16.3 Impuestos y documentos

Según el Servicio de Impuestos Internos, los premios en dinero son renta del **artículo 20 N° 5 de la Ley sobre Impuesto a la Renta**. Cada persona que recibe un premio es responsable de incluirlo en su declaración de impuestos cuando corresponda. La UDD aplica las **retenciones y emite los certificados** que exija la normativa vigente al momento del pago, de modo que el monto que llegue a la cuenta puede ser menor al monto bruto.

- **Personas con RUT chileno:** reciben el pago con la documentación que pida Finanzas UDD. El documento y la eventual retención de impuestos los define Finanzas UDD.
- **Personas extranjeras sin domicilio ni residencia en Chile:** el pago puede estar afecto a **Impuesto Adicional** con retención al momento de pagar, y requiere una cuenta bancaria en Chile o la alternativa que defina Finanzas UDD.

La organización no entrega asesoría tributaria personal.

### 16.4 Continuidad

Los equipos de **1.er lugar, 2.º lugar y Seguridad por diseño** acceden a una sesión de retroalimentación en línea la semana del 14 de diciembre. El viernes 18 de diciembre se publica un resumen con los proyectos y los ganadores.

### 16.5 Certificado

Todas las personas que completen la jornada, presenten con su equipo y entreguen dentro de plazo reciben un **diploma de participación digital**, enviado al correo registrado.

## 17 Conducta y canal de reporte

### 17.1 Código de conducta

Rige el **código de conducta de Hackaconce**, adaptado del código abierto de Major League Hacking, que se publica junto con estas bases y se presenta en la bienvenida. Se aplica a todas las personas del evento (participantes, mentores, jurado, charlistas, voluntariado, organización y público), durante toda la jornada y en los canales digitales del evento, incluido el servidor de Discord.

No se toleran conductas discriminatorias, de acoso, de hostigamiento, de intimidación ni de atención sexual no deseada, en persona ni en línea, ni grabar o fotografiar a alguien que pidió no aparecer, ni crear o difundir deepfakes de otras personas.

**Tampoco se permite** el consumo de alcohol o drogas en el recinto, ni ingresar a la jornada bajo sus efectos.

### 17.2 Cómo reportar

Cualquier persona puede reportar una situación, propia o ajena:

- **En persona**, a cualquier integrante del comité (credencial de Organización) o a la **persona de referencia de bienestar** (credencial de Bienestar).
- **Por correo**, a ecosistema@udd.cl, indicando «Conducta» en el asunto. Estos reportes los leen solo las personas del comité designadas para ello.
- **En Discord**, por mensaje directo a una persona con rol Organización. No se reporta en canales públicos.

Los reportes se tratan **con reserva**: solo los conocen las personas del comité que deben resolverlos, y no se comparte la identidad de quien reporta sin su permiso.

### 17.3 Qué hace la organización

1. Escucha a quien reporta y, si hay un riesgo inmediato, separa a las personas involucradas.
2. Escucha a la persona señalada, cuando sea posible sin poner en riesgo a nadie.
3. Decide una medida proporcional: una advertencia, la separación de un equipo, el retiro del evento o del servidor de Discord, la descalificación del equipo (si hubo participación del equipo) o la prohibición de participar en futuras ediciones.
4. Si los hechos involucran a integrantes de la comunidad UDD y pueden constituir acoso sexual, violencia o discriminación de género, se derivan a la **Política Integral contra el Acoso Sexual, la Violencia y la Discriminación de Género de la UDD** (Ley 21.369). Si pueden ser delito, se orienta a la persona afectada para denunciar ante Carabineros, la PDI o la Fiscalía, y se coopera con la investigación.

En caso de emergencia, se acude de inmediato a cualquier persona de la organización.

## 18 Datos personales de los participantes

El tratamiento de los datos se rige por la **Ley 19.628** sobre protección de la vida privada, vigente hoy. Las modificaciones de la Ley 21.719 entran en vigencia el 15 de octubre de 2027 (Ley 21.855), después del evento, pero esta sección ya sigue sus principios de consentimiento separado y derechos de las personas.

- **Responsable:** Universidad del Desarrollo, a través de la Facultad de Ingeniería (Carrera de Informática) y EdEm, Ecosistema de Emprendimiento UDD, sede Concepción. Contacto: ecosistema@udd.cl.
- **Qué datos:** los del formulario de inscripción (sección 4.1), la asistencia y la entrega del equipo. No se piden datos sensibles; las restricciones alimentarias y de accesibilidad son voluntarias y se usan solo para atender a la persona.
- **Para qué:** gestionar la inscripción, la selección y la confirmación del cupo; registrar el acceso a la sede; formar equipos; comunicarse antes, durante y después del evento; emitir diplomas; pagar premios; y elaborar estadísticas anónimas del evento. No se usan para otros fines ni para publicidad de terceros.
- **RUT o pasaporte:** solo para el control de acceso de la universidad y, en su caso, el pago de premios. Nunca se publica.
- **Dónde quedan y quién los trata:** en **Luma** (Luma AI, Inc., Estados Unidos), plataforma de inscripción, lo que implica una transferencia internacional de datos; en la base de datos de la web del evento, a la que solo accede el comité; y, si la persona lo usa, en **Discord** (Estados Unidos), según la política de cada plataforma. Los datos no se venden ni se ceden a otros terceros, salvo al control de acceso de la sede y, para el pago de premios, a Finanzas UDD.
- **Hasta cuándo:** los datos de inscripción se eliminan **tres meses después del evento** (a más tardar el 12 de marzo de 2027), salvo el nombre y el diploma emitido, que se conservan como registro de participación, y los datos de pago de premios, que se conservan el tiempo que exija la ley tributaria.
- **Derechos:** acceso, rectificación, eliminación, bloqueo y oposición, que se ejercen escribiendo a ecosistema@udd.cl y se responden dentro de los plazos de la Ley 19.628. Cancelar el registro en Luma retira la inscripción. Si la respuesta no es satisfactoria, se puede recurrir a los tribunales, como establece la Ley 19.628.
- **Consentimiento:** se da con la casilla de tratamiento de datos de la inscripción, separada de la aceptación de las bases, y se puede retirar en cualquier momento; retirarlo antes del evento implica dejar el cupo.

## 19 Uso de imagen

Durante la jornada se toman **fotografías y videos** para difusión institucional y académica de la UDD, la Facultad de Ingeniería y EdEm (web, redes sociales, informes y futuras ediciones). Las presentaciones finales se graban.

- La autorización de uso de imagen y voz es **voluntaria y separada** de la aceptación de las bases: se da con una casilla aparte en la inscripción, es gratuita, sin fines comerciales y solo para los fines de este párrafo, conforme a la Ley 19.628. No darla no impide participar.
- **Quien no quiera aparecer** (o no marcó la casilla) recibe en la acreditación un **distintivo** en la credencial. El equipo de fotografía evitará retratarla, y si aparece de forma identificable en una pieza, se retira o se difumina a su pedido. En el pitch, la persona puede presentar sin aparecer en el video, o pedir que su presentación no se publique.
- Cualquier persona puede pedir después del evento que se retire una foto o un video donde aparezca, escribiendo a ecosistema@udd.cl. Se retira de los canales de la UDD; no se pueden retirar copias que ya hayan compartido terceros.
- Los participantes no pueden fotografiar ni grabar a otras personas sin su permiso (sección 17).

## 20 Causales de descalificación y procedimiento

El comité puede dejar a un equipo fuera de la evaluación o de los premios cuando:

- Presente como propio un trabajo hecho por terceros o desarrollado antes del evento, o no declare el material previo que reutilizó (sección 9.2).
- Entregue fuera de plazo (sección 12).
- Use datos personales reales de terceros, datos de fuentes privadas o realice ataques reales (sección 11.1).
- Entregue como solución principal algo excluido por la sección 2.3, si no la reorientó cuando el comité se lo pidió.
- Infrinja las reglas de cuidado 1 a 3 (sección 11.2).
- Incurra en conductas contrarias al código de conducta (sección 17).
- Haya entregado información falsa en la inscripción, incluida la edad, o tenga un integrante que no puede competir (sección 3.2).
- Intente influir indebidamente en el jurado o en la votación del público (por ejemplo, votos duplicados).

Cuando la falta es de **una sola persona** y el resto del equipo no participó en ella, el comité puede retirar solo a esa persona y mantener al equipo en competencia.

**Procedimiento.** El comité informa al equipo por escrito o en persona la causal. El equipo puede presentar sus descargos antes del inicio de las presentaciones finales o, si la causal se conoce después, dentro de los 5 días hábiles siguientes al evento. El comité resuelve con al menos dos de sus integrantes y comunica la decisión por escrito. Si la causal se conoce después de la premiación, el premio puede revocarse y pasa al equipo siguiente.

## 21 Seguridad, responsabilidad y logística

### 21.1 Qué traer

- **Cédula de identidad o pasaporte** (obligatorio para entrar).
- Computador portátil y cargador. La organización no presta computadores.
- Alargador o zapatilla eléctrica, si tienen (los enchufes son limitados).
- Ropa cómoda y una botella para agua.

La organización entrega **desayuno, almuerzo y colación** a los participantes, considerando las restricciones alimentarias informadas en la inscripción.

### 21.2 Conexión a internet

La organización gestiona con la sede el acceso a una red de invitados para personas externas a la UDD. Se recomienda llevar datos móviles como respaldo.

### 21.3 Cuidado de tus cosas, de la sede y seguridad

- **Cuida tus objetos personales y tu computador.** La sala es compartida por unas 60 personas durante todo el día, así que te recomendamos no dejarlos solos ni a la vista. La organización buscará habilitar un lugar de guardado para mochilas y equipos. Si pierdes algo o ves algo raro, avisa de inmediato a la organización.
- **Cuida las instalaciones y los equipos de la universidad.** Si algo se daña, avisa a la organización.
- **Seguro:** la organización está verificando qué cobertura tienen las personas que no son estudiantes de la UDD en actividades dentro de la sede, y lo informará por correo.
- **Emergencias:** ante cualquier emergencia, avisa a cualquier persona de la organización. Se activa el protocolo de la sede y, si hace falta, se llama a los servicios de urgencia. Hay que seguir las instrucciones del personal de la sede y de la organización, incluidas las de evacuación.

### 21.4 Llegada

El acceso a la sede es por Av. Sanhueza 1750. Las indicaciones para llegar al Gimnasio 204 y sobre estacionamiento se envían por correo antes del evento.

## 22 Disposiciones finales

1. El comité organizador puede **modificar estas bases** por razones fundadas, de fuerza mayor o de disponibilidad de recursos. Toda modificación se publica en la web y en el canal #anuncios de Discord, se envía a los correos registrados e indica la fecha de la nueva versión. Los cambios no pueden afectar la evaluación de un equipo después de que haya entregado.
2. Si el evento debe **suspenderse o postergarse** por fuerza mayor (por ejemplo, un corte de suministro, una emergencia sanitaria o un cierre de la sede), se avisa por los mismos canales y se informa la nueva fecha o la forma de cierre. Una suspensión no genera derecho a indemnización.
3. Las situaciones no previstas las resuelve el comité, con criterio de equidad entre los equipos.
4. Participar implica aceptar estas bases, el código de conducta y las instrucciones que la organización dé durante la jornada.
5. Estas bases se rigen por las leyes de Chile.

## 23 Contacto

Las consultas sobre estas bases o la inscripción se reciben hasta las **18:00 del jueves 10 de diciembre** en:

| Canal | Contacto |
|---|---|
| Correo de la organización (EdEm) | ecosistema@udd.cl |
| Servidor de Discord de Hackaconce, canal #preguntas-organizacion | Invitación en «Mi espacio», en la web |
| Web del evento | www.hackaconce.xyz: bases, preguntas frecuentes, Mi espacio y reloj |

---

## Anexo A. Pauta de evaluación detallada

Escala común: **1** insuficiente · **2** débil · **3** adecuado · **4** bueno · **5** sobresaliente. La tabla describe los niveles 1, 3 y 5; los niveles 2 y 4 son intermedios.

| Criterio | 1 | 3 | 5 |
|---|---|---|---|
| Impacto en las personas (25 %) | No queda claro a quién ayuda ni por qué el problema importa. | Usuario y problema definidos, con algún dato o caso que los respalde. | Problema real y relevante en Chile, usuario concreto, y una explicación convincente de cuánto mejora su situación. |
| Seguridad y ética por diseño (25 %) | No identifica riesgos o la hoja de riesgos está vacía. | Identifica riesgos razonables y menciona algún comentario recibido de mentores. | Hoja de riesgos completa, la lámina «Dónde falla» nombra fallas reales, el equipo respondió al menos un comentario de mentores y declaró cómo usó la IA. |
| Solución, *Construir* (20 %) | No hay prototipo demostrable. | El prototipo muestra el flujo principal, aunque sea parcial o simulado. | El prototipo muestra en vivo el caso principal, aunque partes estén simuladas y eso se declare. |
| Solución, *Explorar* (20 %) | Análisis superficial o material sin un uso claro. | Análisis con método y evidencia, o prototipo o material utilizable. | El análisis se apoya en pruebas que otra persona puede repetir y termina en una recomendación clara. |
| Solución, *Proponer* (20 %) | Idea general sin aplicación concreta. | Propuesta aplicable a un caso, con responsables identificados. | El protocolo dice quién hace qué, cuándo y con qué recursos, aplicado a un caso concreto. |
| Creatividad (15 %) | Replica una solución existente sin aporte propio. | Combina ideas conocidas de forma razonable. | Enfoque original que se diferencia claramente de lo existente. |
| Presentación (15 %) | Poco clara, excede el tiempo o no responde las preguntas. | Clara en lo principal y responde la mayoría de las preguntas. | Clara, centrada en la demostración o el caso, con respuestas sólidas que muestran comprensión de la propuesta. |

## Anexo B. Calendario resumido

| Fecha | Qué pasa |
|---|---|
| Lunes 23 de noviembre | Abren las inscripciones en Luma |
| Viernes 4 de diciembre | Envío de agenda, pauta y plantillas · plazo para premios de auspiciadores |
| Domingo 6 de diciembre, 23:59 | Corte de la primera ronda de cupos |
| Lunes 7 de diciembre | Correo de confirmación de cupo a las personas aceptadas en la primera ronda |
| Miércoles 9 de diciembre, 23:59 | **Cierre de inscripciones** · plazo para confirmar la primera ronda, ajustes de accesibilidad y equipos autoformados |
| Jueves 10 de diciembre | 09:00 segunda ronda de cupos (confirmar hasta las 15:00) · 15:00 a 19:00 asignación de equipos y sorteo del orden de pitch · 18:00 cierre de consultas · 20:00 cada persona ve su equipo en «Mi espacio» y lo recibe por correo |
| Viernes 11 de diciembre | Envío del video de bienvenida por correo |
| **Sábado 12 de diciembre, 08:30 – 18:00** | **Hackaconce** |
| Semana del 14 de diciembre | Retroalimentación a los equipos de continuidad |
| Viernes 18 de diciembre | Publicación del resumen de proyectos y ganadores |
| Hasta el 11 de enero de 2027 | Plazo para que los ganadores envíen sus datos de pago (30 días corridos) |
| 12 de marzo de 2027 | Eliminación de los datos de inscripción |
