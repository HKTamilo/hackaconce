"""Capa 0: deteccion por reglas. Instantanea, sin modelos y sin red."""
import re

from .modelos import Accion, Tipo

MAY = "A-ZÁÉÍÓÚÜÑ"
MIN = "a-záéíóúüñ"
PALABRA = rf"[{MAY}][{MAY}{MIN}]+"
NOMBRE_PROPIO = rf"{PALABRA}(?:\s+(?:(?:de|del|la|las|los|y)\s+){{0,2}}{PALABRA})*"

RUT = re.compile(r"(?<![\d.])\d{1,2}\.?\d{3}\.?\d{3}\s?-\s?[\dkK](?!\w)")
TELEFONO = re.compile(r"(?<![\d.])(?:\+?56[\s-]?)?(?:9[\s-]?\d{4}|[2-7]\d[\s-]?\d{3})[\s-]?\d{4}(?![\d.]?\d)")
CORREO = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
DIRECCION = re.compile(
    rf"\b(?:[Cc]alle|[Aa]v(?:enida|da)?\.?|[Pp]asaje|[Pp]sje\.?)\s+{NOMBRE_PROPIO}"
    r"(?:\s+(?:#|[Nn][°º]?\s?)?\d{1,5})?"
)
MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
FECHA = re.compile(
    rf"\b(?:el )?(?:\d{{1,2}}[/-]\d{{1,2}}[/-]\d{{4}}|\d{{1,2}} de (?:{'|'.join(MESES)}) (?:de |del )?\d{{4}})\b",
    re.IGNORECASE,
)
# Los rangos que escribe rango_edad() no cuentan como una edad escrita tal cual (el espejo vuelve a leer el texto protegido).
EDAD = re.compile(
    r"\b(?:(?<=tengo )|(?<=tiene )|(?<=de )|(?<=, )|(?<=\())?(?<!\d y )(?<!menor de )(\d{1,3}) años\b"
    r"(?! (?:de|con|en|como|trabajando|fumando|tomando|atrás|o más))",
    re.IGNORECASE,
)
NOMBRE = re.compile(rf"(?:\b[Mm]e llamo|\b[Mm]i nombre es|\b[Ss]e llama|\b[Ss]oy)\s+(?!Persona [A-Z]{{1,2}}\b)({NOMBRE_PROPIO})")
# Terceros: «mi hijo Matías», «mi pareja Tomás», «la doctora Andrea Soto». El disparador no distingue mayusculas,
# pero el nombre si debe empezar con mayuscula: «mi hijo tiene asma» o «mi doctor quiere» no calzan.
PARENTESCO = (
    r"hij[oa]s?|pareja|espos[oa]|marido|mujer|polol[oa]|novi[oa]|conviviente|madre|padre|mam[aá]|pap[aá]|herman[oa]|"
    r"abuel[oa]|n?iet[oa]|t[ií][oa]|prim[oa]|sobrin[oa]|cu[ñn]ad[oa]|suegr[oa]|yerno|nuera|amig[oa]|compa[ñn]er[oa]|"
    r"jef[ea]|profesor(?:a)?|doctor(?:a)?|m[eé]dic[oa]|pediatra|matron[a]?|enfermer[oa]|psic[oó]log[oa]|"
    r"especialista|tratante|kinesi[oó]log[oa]|nutricionista"
)
TERCERO = re.compile(
    rf"\b(?i:(?:mi|mis|su|sus|la|el)\s+(?:{PARENTESCO})|(?:Dr|Dra|Doctor|Doctora)\.?)\s+"
    rf"(?:(?i:llamad[oa]|de nombre)\s+)?(?!Persona [A-Z]{{1,2}}\b)({NOMBRE_PROPIO})"
)
# Ocupaciones frecuentes, solo en primera persona («soy inspectora», «trabajo como enfermero»): decir «mi hijo es profesor»
# o «soy diabética» no cuenta. La lista es cerrada y nunca estara completa: lo que falte lo puede marcar el modelo.
OCUPACIONES = (
    r"profesor|docente|educador|inspector|director|orientador|parvulari|"
    r"enfermer|t[eé]cnic[oa] en enfermer[ií]a|param[eé]dic|m[eé]dic|doctor|dentista|matron|psic[oó]log|kinesi[oó]log|"
    r"nutricionista|fonoaudi[oó]log|terapeuta|abogad|juez|notari|ingenier|arquitect|contador|auditor|administrativ|"
    r"secretari|vendedor|cajer|garz[oó]n|cociner|panader|carnicer|conductor|chofer|taxista|camionero|mec[aá]nic|"
    r"electricist|gasf[ií]ter|carpinter|alba[ñn]il|guardia|carabinero|polic[ií]a|bombero|militar|periodista|"
    r"dise[ñn]ador|programador|peluquer|costurer|agricultor|pescador|minero|obrero|feriante|comerciante|empresari"
)
OCUPACION = re.compile(
    rf"\b(?:[Ss]oy|[Tt]rabajo\s+(?:como|de)|[Mm]e\s+desempe[ñn]o\s+como|[Ee]jerzo\s+como)\s+(?:(?:un|una)\s+)?"
    rf"((?:{OCUPACIONES})\w*)",
    re.IGNORECASE,
)
INSTITUCIONES = {
    "Centro de Salud": r"CESFAM|[Cc]esfam|SAPU|CECOSF|[Cc]onsultorio|[Hh]ospital|[Cc]l[ií]nica|[Pp]osta",
    "Establecimiento Educacional": r"[Ll]iceo|[Cc]olegio|[Ee]scuela|[Jj]ard[ií]n [Ii]nfantil|[Uu]niversidad|[Ii]nstituto",
}

COMUNAS = """
Concepción|Coronel|Chiguayante|Florida|Hualqui|Lota|Penco|San Pedro de la Paz|Santa Juana|Talcahuano|Tomé|Hualpén
Lebu|Arauco|Cañete|Contulmo|Curanilahue|Los Álamos|Tirúa|Los Ángeles|Antuco|Cabrero|Laja|Mulchén|Nacimiento|Negrete
Quilaco|Quilleco|San Rosendo|Santa Bárbara|Tucapel|Yumbel|Alto Biobío|Chillán|Chillán Viejo|Bulnes|Coelemu|Quillón
San Carlos|San Nicolás|Yungay|Coihueco|Quirihue|Arica|Iquique|Alto Hospicio|Pozo Almonte|Antofagasta|Calama|Tocopilla
Mejillones|Taltal|Copiapó|Caldera|Vallenar|Chañaral|Huasco|La Serena|Coquimbo|Ovalle|Illapel|Vicuña|Salamanca|Los Vilos
Valparaíso|Viña del Mar|Quilpué|Villa Alemana|Concón|Quintero|Puchuncaví|Casablanca|San Antonio|Cartagena|Quillota
La Calera|Limache|Olmué|San Felipe|Los Andes|La Ligua|Petorca|Rancagua|Machalí|Rengo|San Fernando|Santa Cruz|Pichilemu
Graneros|Talca|Curicó|Linares|Constitución|Cauquenes|Molina|Parral|San Javier|Temuco|Padre Las Casas|Villarrica|Pucón
Angol|Victoria|Lautaro|Nueva Imperial|Carahue|Collipulli|Traiguén|Loncoche|Pitrufquén|Freire|Valdivia|La Unión
Río Bueno|Panguipulli|Paillaco|Los Lagos|Puerto Montt|Puerto Varas|Osorno|Castro|Ancud|Quellón|Calbuco|Frutillar
Llanquihue|Purranque|Coyhaique|Aysén|Puerto Aysén|Punta Arenas|Puerto Natales|Santiago|Cerrillos|Cerro Navia|Conchalí
El Bosque|Estación Central|Huechuraba|Independencia|La Cisterna|La Florida|La Granja|La Pintana|La Reina|Las Condes
Lo Barnechea|Lo Espejo|Lo Prado|Macul|Maipú|Ñuñoa|Pedro Aguirre Cerda|Peñalolén|Providencia|Pudahuel|Quilicura
Quinta Normal|Recoleta|Renca|San Joaquín|San Miguel|San Ramón|Vitacura|Puente Alto|Pirque|San José de Maipo|Colina
Lampa|Tiltil|San Bernardo|Buin|Calera de Tango|Paine|Melipilla|Curacaví|Talagante|El Monte|Padre Hurtado|Peñaflor
""".strip().replace("\n", "|").split("|")
# Tambien son palabras comunes o apellidos: solo cuentan escritas con mayuscula.
AMBIGUAS = set(
    "Florida|Laja|Nacimiento|Caldera|Constitución|Molina|Parral|Victoria|Castro|Independencia|Providencia|Colina|"
    "Coronel|Linares|Salamanca|La Granja|La Reina|El Bosque|La Unión|Los Andes|Los Lagos|Los Ángeles|"
    "Estación Central|Recoleta|El Monte|Santa Cruz|La Cisterna|Freire|Negrete|Los Álamos|Bulnes|San Antonio|Tomé".split("|")
)


def _sin_tildes(s: str) -> str:
    return s.translate(str.maketrans("áéíóúÁÉÍÓÚ", "aeiouAEIOU"))


def _alternativas(nombres) -> str:
    formas = {n for n in nombres} | {_sin_tildes(n) for n in nombres}
    return "|".join(re.escape(n) for n in sorted(formas, key=len, reverse=True))


_claras = re.compile(rf"(?<!\w)(?:{_alternativas(set(COMUNAS) - AMBIGUAS)})(?!\w)", re.IGNORECASE)
_ambiguas = re.compile(rf"(?<!\w)(?:{_alternativas(AMBIGUAS)})(?!\w)")

# Datos clinicos que nunca se tocan: dosis, resultados de examenes, presion.
CLINICO = re.compile(
    r"\d+(?:[.,]\d+)?\s?(?:mg|mcg|µg|ug|ml|gr?|UI|mUI|U|%|mmHg|mmol|meq|ng|pg|lpm|kg|cm)(?:/\w+)?\b"
    r"|\b(?:TSH|T3|T4|HbA1c|PSA|LDL|HDL|VIH|PCR|IMC|CD4|VHS|INR)\b(?:\s+libre)?(?:\s*(?:de|en|:|=))?\s*\d*(?:[.,]\d+)?"
    r"|\b\d{2,3}/\d{2,3}\b(?!/)",
    re.IGNORECASE,
)
# Diagnosticos, enfermedades y remedios: identifican a la persona, pero son lo que se le consulta a la IA.
# Si el modelo los marca como otra cosa («enfermedad de Fabry» como comuna), no se tocan.
DIAGNOSTICO = re.compile(
    r"\b(?:enfermedad(?:es)?|s[ií]ndrome|trastorno|diabet\w+|asma|anemia|hipo\w*tiroidismo|hipertensi[oó]n|c[aá]ncer|"
    r"tumor|leucemia|linfoma|epilepsia|artritis|artrosis|lupus|fibrosis|esclerosis|colesterol|obesidad|depresi[oó]n|"
    r"ansiedad|migra[ñn]a|gastritis|asm[aá]tic\w+|Fabry|Gaucher|Pompe|Huntington|Duchenne|Crohn|Parkinson|Alzheimer|"
    r"salbutamol|metformina|levotiroxina|atorvastatina|sulfato ferroso|agalsidasa|insulina|losart[aá]n|enalapril|"
    r"omeprazol|paracetamol|ibuprofeno|amoxicilina)\b",
    re.IGNORECASE,
)


def rango_edad(edad: int) -> str:
    if edad < 2:
        return "menor de 2 años"
    if edad < 18:
        base = edad // 5 * 5
        return f"entre {max(base, 2)} y {min(base + 4, 17)} años"
    if edad >= 90:
        return "90 años o más"
    if edad < 20:
        return "entre 18 y 19 años"
    return f"entre {edad // 10 * 10} y {edad // 10 * 10 + 9} años"


def _fecha_general(texto: str, contexto: str) -> str:
    if texto.lower().startswith("el "):
        return "en " + _fecha_general(texto[3:], contexto)
    anio = re.search(r"\d{4}$", texto).group()
    if re.search(r"\bnac[ií]", contexto, re.IGNORECASE):
        return anio
    if m := re.match(r"\d{1,2}[/-](\d{1,2})[/-]", texto):
        n = int(m.group(1))
        return f"{MESES[n - 1]} de {anio}" if 1 <= n <= 12 else anio
    mes = next(m for m in MESES if m in texto.lower())
    return f"{mes} de {anio}"


Hallazgo = tuple[int, int, Tipo, Accion, str]


def detectar(texto: str) -> list[Hallazgo]:
    """Devuelve (inicio, fin, tipo, accion, reemplazo o categoria del alias)."""
    h: list[Hallazgo] = []
    for patron, tipo, etiqueta in (
        (RUT, "rut", "[RUT]"), (CORREO, "correo", "[correo]"),
        (TELEFONO, "telefono", "[teléfono]"), (DIRECCION, "direccion", "[dirección]"),
    ):
        h += [(*m.span(), tipo, "eliminar", etiqueta) for m in patron.finditer(texto)]
    for m in FECHA.finditer(texto):
        contexto = texto[max(0, m.start() - 25):m.start()]
        h.append((*m.span(), "fecha", "generalizar", _fecha_general(m.group(), contexto)))
    for m in EDAD.finditer(texto):
        if (edad := int(m.group(1))) <= 115:
            h.append((*m.span(), "edad", "generalizar", rango_edad(edad)))
    for categoria, clase in INSTITUCIONES.items():
        for m in re.finditer(rf"\b(?:{clase})\s+(?:(?:de|del|la|las|los)\s+){{0,2}}{NOMBRE_PROPIO}", texto):
            h.append((*m.span(), "institucion", "alias", categoria))
    h += [(*m.span(1), "nombre", "alias", "Persona") for m in NOMBRE.finditer(texto)]
    h += [(*m.span(1), "nombre", "alias", "Persona") for m in TERCERO.finditer(texto)]
    h += [(*m.span(1), "ocupacion", "generalizar", "[trabajo]") for m in OCUPACION.finditer(texto)]
    for patron in (_claras, _ambiguas):
        h += [(*m.span(), "comuna", "alias", "Comuna") for m in patron.finditer(texto)]
    return h


def es_clinico(texto: str, inicio: int, fin: int) -> bool:
    return any(
        m.start() < fin and inicio < m.end()
        for patron in (CLINICO, DIAGNOSTICO) for m in patron.finditer(texto) if m.group().strip()
    )


def _clave(s: str) -> str:
    return _sin_tildes(" ".join(s.lower().split()))


_COMUNAS_CLAVE = {_clave(c) for c in COMUNAS}


def es_comuna(trozo: str) -> bool:
    return _clave(trozo) in _COMUNAS_CLAVE
