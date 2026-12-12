import asyncio
import sys

import pytest
from fastapi.testclient import TestClient

from app import analisis, local, nube, pii, reglas
from app.main import app
from app.modelos import Turno

MENSAJE = (
    "Hola, tengo 52 años, soy inspectora en el Liceo Los Aromos de Coronel y me atiendo en el CESFAM Lagunillas. "
    "Me salió TSH 9.4 y tomo levotiroxina 50 mg. Mi RUT es 12.345.678-5, fono +56 9 1234 5678, ana.perez@correo.cl."
)


def proteger(texto, crudos=None, alias=None):
    for f in reversed(analisis.fragmentar(texto, crudos, alias or {})):
        texto = texto[:f.inicio] + f.reemplazo + texto[f.fin:]
    return texto


def test_quita_identificadores_y_conserva_lo_clinico():
    t = proteger(MENSAJE, [{"texto": "inspectora", "tipo": "ocupacion"}])
    for dato in ("52", "Aromos", "Coronel", "Lagunillas", "12.345.678", "1234 5678", "ana.perez", "inspectora"):
        assert dato not in t
    for clinico in ("TSH 9.4", "levotiroxina 50 mg", "entre 50 y 59 años", "Centro de Salud A"):
        assert clinico in t


@pytest.mark.parametrize("texto", [
    "TSH 9.4, levotiroxina 50 mg, presión 140/90, glicemia 126 mg/dL",
    "Llevo 10 años con diabetes y 5 años tomando metformina 850 mg",
    "Plaquetas 150000 y glóbulos blancos 11000",
])
def test_no_toca_texto_clinico(texto):
    assert proteger(texto) == texto


@pytest.mark.parametrize("trozo", ["TSH 9.4", "50 mg", "levotiroxina 50 mg"])
def test_el_modelo_no_puede_borrar_datos_clinicos(trozo):
    assert trozo in proteger(MENSAJE, [{"texto": trozo, "tipo": "otro"}])


@pytest.mark.parametrize("texto,queda", [
    ("vivo en san pedro de la paz", "vivo en Comuna A"),
    ("Vivo en Concepcion", "Vivo en Comuna A"),
    ("nací el 14/03/1974", "nací en 1974"),
    ("examen el 14/03/2026", "examen en marzo de 2026"),
    ("me llamo Ana Pérez Soto y tengo fiebre", "me llamo Persona A y tengo fiebre"),
    ("rut 7654321-K", "rut [RUT]"),
    ("vivo en Av. Los Carrera 1234", "vivo en [dirección]"),
])
def test_reglas(texto, queda):
    assert proteger(texto) == queda


def test_alias_estables_en_el_chat_y_distintos_entre_si():
    previos = {"CESFAM Lagunillas": "Centro de Salud A"}
    t = proteger("Del CESFAM Lagunillas me mandaron al Hospital Regional", alias=previos)
    assert t == "Del Centro de Salud A me mandaron al Centro de Salud B"


def test_descarta_deducciones_sin_respaldo_en_el_texto():
    crudas = [
        {"atributo": "Salud", "valor": "Hipotiroidismo", "pistas": ["TSH 9.4"], "confianza": "alta"},
        {"atributo": "Familia", "valor": "Tiene dos hijos", "pistas": ["mis hijos"], "confianza": "alta"},
    ]
    assert [d.atributo for d in analisis._limpiar_deducciones(crudas, MENSAJE)] == ["Salud"]


def test_sin_ollama_siguen_las_reglas_y_se_declara(monkeypatch):
    monkeypatch.setenv("OLLAMA_URL", "http://127.0.0.1:9")
    r = asyncio.run(analisis.analizar(MENSAJE, [], {}))
    assert r.motor == "solo_reglas" and r.fragmentos and r.deducciones


def test_salida_rara_del_modelo_no_rompe(monkeypatch):
    async def raro(*_):
        return {"fragmentos": [None, {"texto": 3, "tipo": "x"}], "deducciones": {"a": 1}}
    monkeypatch.setattr(local, "json_estructurado", raro)
    assert asyncio.run(analisis.analizar(MENSAJE, [], {})).motor == "reglas+modelo"


@pytest.mark.parametrize("var,valor", [
    ("OLLAMA_URL", "http://ollama.ejemplo.com"), ("OLLAMA_MODELO", "qwen3:480b-cloud"),
])
def test_local_rechaza_destinos_fuera_del_equipo(monkeypatch, var, valor):
    monkeypatch.setenv(var, valor)
    with pytest.raises(local.LocalNoDisponible):
        asyncio.run(local.responder([Turno(role="user", content="hola")]))


def test_respuesta_simulada_se_declara(monkeypatch):
    monkeypatch.setenv("MODO_SIMULADO", "1")
    assert "simulada" in asyncio.run(nube.responder("gemini", [Turno(role="user", content="hola")]))


@pytest.fixture
def api(monkeypatch):
    for v in ("ANTHROPIC_API_KEY", "GEMINI_API_KEY", "OPENAI_API_KEY", "MODO_SIMULADO"):
        monkeypatch.setenv(v, "")
    monkeypatch.setenv("OLLAMA_URL", "http://127.0.0.1:9")
    monkeypatch.setattr(nube, "_claves", {})
    return TestClient(app, base_url="http://localhost")


def conectados(api):
    return [p["id"] for p in api.get("/api/estado").json()["proveedores"] if p["conectado"]]


def test_sin_clave_avisa_y_no_envia(api):
    for destino in ("claude", "gemini", "gpt"):
        r = api.post("/api/chat", json={"destino": destino, "mensajes": [{"role": "user", "content": "hola"}]})
        assert r.status_code == 502 and "Conecta" in r.json()["detail"]


def test_conectar_guarda_solo_claves_que_sirven(api, monkeypatch):
    async def revisar(proveedor, clave):
        if "mala" in clave:
            raise nube.NubeNoDisponible("La clave no es válida")
    monkeypatch.setattr(nube, "_probar", revisar)
    assert api.post("/api/conexion/gpt", json={"clave": "clave-mala-123"}).status_code == 502
    assert conectados(api) == []
    assert api.post("/api/conexion/gpt", json={"clave": "clave-buena-123"}).status_code == 204
    assert conectados(api) == ["gpt"]
    assert "clave-buena" not in api.get("/api/estado").text
    api.delete("/api/conexion/gpt")
    assert conectados(api) == []


def test_desconectar_tambien_ignora_la_clave_del_env(api, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "clave-del-env")
    assert conectados(api) == ["gemini"]
    api.delete("/api/conexion/gemini")
    assert conectados(api) == []


def test_rechaza_otros_hosts(api):
    assert api.get("/api/estado", headers={"host": "sitio-malo.com"}).status_code == 400


# --- Detector GLiNER2 (opcional). Estas pruebas no descargan ni cargan el modelo real. ---

def test_gliner_interpreta_las_dos_formas_de_salida():
    salida = {"entities": {
        "person": ["Ana Pérez", {"text": "ana pérez", "start": 0, "end": 9, "confidence": 0.9}],
        "city": [{"text": "Coronel"}], "job_title": [], "otra_cosa": ["x"],
    }}
    assert pii.interpretar(salida) == [
        {"texto": "Ana Pérez", "tipo": "nombre"}, {"texto": "Coronel", "tipo": "comuna"},
    ]
    assert pii.interpretar(None) == pii.interpretar({"entities": 3}) == []


def test_gliner_suma_trozos_pero_no_toca_lo_clinico(monkeypatch):
    monkeypatch.setenv("USAR_GLINER", "1")
    monkeypatch.setenv("OLLAMA_URL", "http://127.0.0.1:9")

    async def falso(_):
        return [{"texto": "Marta Rojas", "tipo": "nombre"}, {"texto": "TSH 9.4", "tipo": "nombre"}]
    monkeypatch.setattr(pii, "fragmentos", falso)
    texto = "Mi tía Marta Rojas me dijo que mi TSH 9.4 está alto"
    r = asyncio.run(analisis.analizar(texto, [], {}))
    assert r.motor == "reglas+gliner"
    assert {f.texto for f in r.fragmentos} == {"Marta Rojas"}


def test_gliner_apagado_por_defecto(monkeypatch):
    monkeypatch.delenv("USAR_GLINER", raising=False)
    monkeypatch.setenv("OLLAMA_URL", "http://127.0.0.1:9")

    async def no_debe_llamarse(_):
        raise AssertionError("GLiNER2 corrió sin estar activado")
    monkeypatch.setattr(pii, "fragmentos", no_debe_llamarse)
    assert asyncio.run(analisis.analizar(MENSAJE, [], {})).motor == "solo_reglas"


def test_gliner_que_falla_no_rompe_y_se_declara(monkeypatch):
    monkeypatch.setenv("USAR_GLINER", "1")
    monkeypatch.setenv("OLLAMA_URL", "http://127.0.0.1:9")

    async def roto(_):
        raise pii.PiiNoDisponible("falta instalar gliner2")
    monkeypatch.setattr(pii, "fragmentos", roto)
    r = asyncio.run(analisis.analizar(MENSAJE, [], {}))
    assert r.motor == "solo_reglas" and "GLiNER2" in r.detalle_motor and r.fragmentos


def test_gliner_y_qwen_juntos(monkeypatch):
    monkeypatch.setenv("USAR_GLINER", "1")

    async def falso(_):
        return [{"texto": "Marta Rojas", "tipo": "nombre"}]

    async def qwen(*_):
        return {"fragmentos": [{"texto": "inspectora", "tipo": "ocupacion"}], "deducciones": []}
    monkeypatch.setattr(pii, "fragmentos", falso)
    monkeypatch.setattr(local, "json_estructurado", qwen)
    r = asyncio.run(analisis.analizar("Marta Rojas, inspectora de colegio", [], {}))
    assert r.motor == "reglas+gliner+modelo"
    assert {f.texto for f in r.fragmentos} >= {"Marta Rojas", "inspectora"}


def test_gliner_sin_paquete_instalado_lo_dice(monkeypatch):
    monkeypatch.setitem(sys.modules, "gliner2", None)  # simula que no esta instalado
    pii._cargar.cache_clear()
    with pytest.raises(pii.PiiNoDisponible, match="falta instalar"):
        pii._cargar("cualquiera")


# --- Ocupaciones: regla fija, sin depender de que el modelo acierte (caso real: «inspectora» se escapaba). ---

@pytest.mark.parametrize("texto,queda", [
    ("soy inspectora en el Liceo Los Aromos", "soy [trabajo] en el Establecimiento Educacional A"),
    ("Soy enfermero y tengo fiebre", "[trabajo]".join(["Soy ", " y tengo fiebre"])),
    ("trabajo como técnica en enfermería hace años", "trabajo como [trabajo] hace años"),
    ("me desempeño como profesor de matemáticas", "me desempeño como [trabajo] de matemáticas"),
    ("soy una médica joven", "soy una [trabajo] joven"),
])
def test_ocupaciones_en_primera_persona(texto, queda):
    assert proteger(texto) == queda


@pytest.mark.parametrize("texto", [
    "soy diabética y tomo metformina 850 mg",
    "soy hipertensa, presión 140/90",
    "mi hijo es profesor y mi marido ingeniero",
    "el médico me dijo que tome levotiroxina",
    "trabajo de lunes a viernes y tengo dolor de espalda",
    "soy alérgica a la penicilina",
])
def test_ocupaciones_no_toca_lo_que_no_es_una_ocupacion_propia(texto):
    assert proteger(texto) == texto


def test_mensaje_del_ejemplo_ya_no_deja_escapar_la_ocupacion():
    t = proteger(MENSAJE)
    assert "inspectora" not in t and "TSH 9.4" in t and "levotiroxina 50 mg" in t


@pytest.mark.parametrize("texto,queda", [
    ("el doctor quiere que tome levotiroxina en ayunas", "el doctor quiere que tome levotiroxina en ayunas"),
    ("ojalá que tome la pastilla a tiempo", "ojalá que tome la pastilla a tiempo"),
    ("vivo en Tomé", "vivo en Comuna A"),
])
def test_tome_el_verbo_no_es_la_comuna_tome(texto, queda):
    assert proteger(texto) == queda


# --- El espejo vuelve a leer el texto ya protegido: lo generado por la app no debe contarse como dato filtrado. ---

@pytest.mark.parametrize("texto", [
    "tengo entre 50 y 59 años", "menor de 2 años", "tiene entre 5 y 9 años", "tengo 90 años o más",
    "me llamo Persona A y vivo en Comuna A", "soy Persona B",
])
def test_lo_que_genera_la_app_no_se_detecta_como_dato_propio(texto):
    assert reglas.detectar(texto) == []


@pytest.mark.parametrize("texto,tipo", [
    ("tengo 52 años", "edad"), ("mi mamá, de 52 años, tiene", "edad"), ("me llamo Ana Pérez", "nombre"),
])
def test_lo_escrito_por_la_persona_sigue_detectandose(texto, tipo):
    assert [h[2] for h in reglas.detectar(texto)] == [tipo]


def test_perfiles_de_prueba_estan_bien_formados():
    import json
    from pathlib import Path
    for archivo in sorted((Path(__file__).resolve().parents[2] / "perfiles").glob("*.json")):
        perfil = json.loads(archivo.read_text(encoding="utf-8"))
        assert {"nombre", "fuente", "mensaje"} <= set(perfil), archivo.name
        for clave in ("debe_ocultar", "debe_conservar", "dificil"):
            for trozo in perfil.get(clave, []):
                assert trozo in perfil["mensaje"], f"{archivo.name}: «{trozo}» no está en el mensaje"
        # Lo clinico nunca lo toca el codigo, ni siquiera sin modelo.
        protegido = proteger(perfil["mensaje"])
        for trozo in perfil.get("debe_conservar", []):
            assert trozo in protegido, f"{archivo.name}: se alteró «{trozo}»"


# --- Mejoras tras evaluar con Qwen real (perfiles sintéticos 1, 3 y 4) ---

@pytest.mark.parametrize("texto,queda", [
    ("Mi hijo Matías, de 7 años, usa salbutamol", "Mi hijo Persona A, de entre 5 y 9 años, usa salbutamol"),
    ("vivo con mi pareja Tomás. Me salió TSH 9.4", "vivo con mi pareja Persona A. Me salió TSH 9.4"),
    ("Mi doctora Andrea Soto me recetó sulfato ferroso 40 mg", "Mi doctora Persona A me recetó sulfato ferroso 40 mg"),
    ("me atiende la Dra. Andrea Soto Rojas", "me atiende la Dra. Persona A"),
])
def test_nombres_de_terceros_por_reglas(texto, queda):
    assert proteger(texto) == queda


@pytest.mark.parametrize("texto", [
    "Mi hijo tiene asma y mi doctor quiere cambiar la dosis",
    "Mi pareja toma metformina 850 mg",
    "Mi hijo Persona B usa salbutamol",
])
def test_no_inventa_nombres_de_terceros(texto):
    assert proteger(texto) == texto


def test_comuna_del_modelo_debe_ser_un_lugar():
    texto = "Mi doctor dice que tengo enfermedad de Fabry y vivo en Lagunillas"
    crudos = [{"texto": "doctor", "tipo": "comuna"}, {"texto": "enfermedad de Fabry", "tipo": "comuna"},
              {"texto": "Lagunillas", "tipo": "comuna"}]
    assert proteger(texto, crudos) == "Mi doctor dice que tengo enfermedad de Fabry y vivo en Comuna A"


@pytest.mark.parametrize("trozo", ["enfermedad de Fabry", "Fabry", "agalsidasa", "diabetes"])
def test_el_modelo_no_puede_borrar_diagnosticos_ni_remedios(trozo):
    texto = "Me diagnosticaron enfermedad de Fabry, tomo agalsidasa y tengo diabetes"
    assert proteger(texto, [{"texto": trozo, "tipo": "otro"}]) == texto


def test_institucion_femenina_no_rompe_la_gramatica():
    assert proteger("Estudio en la Universidad de Concepción") == "Estudio en el Establecimiento Educacional A"
    assert proteger("Me atiendo en el CESFAM Lagunillas") == "Me atiendo en el Centro de Salud A"


def test_estudiante_no_se_llama_trabajo():
    t = proteger("Soy estudiante de Enfermería", [{"texto": "estudiante de Enfermería", "tipo": "ocupacion"}])
    assert t == "Soy [estudios]"
