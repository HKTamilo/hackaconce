from fastapi.testclient import TestClient

from app.main import app

cliente = TestClient(app, base_url="http://localhost")


def detectar(texto: str) -> set[str]:
    r = cliente.post("/api/detectar", json={"texto": texto})
    assert r.status_code == 200
    return set(r.json())


def test_avisa_cada_tipo_una_vez():
    r = cliente.post("/api/detectar", json={"texto": "Mi RUT es 12.345.678-5 y el de mi hijo 11.111.111-1"})
    assert r.json() == ["rut"]


def test_reconoce_varios_datos():
    assert {"rut", "edad", "comuna"} <= detectar("Tengo 52 años, vivo en Talcahuano, RUT 12.345.678-5")


def test_lo_clinico_no_alarma():
    assert detectar("Me salió TSH 9.4 y tomo levotiroxina 50 mg, ¿es grave?") == set()
