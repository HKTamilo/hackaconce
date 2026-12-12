import asyncio

import pytest

from app import local, resumen

CHAT = [
    "Hola, vivo en Coronel y me siento cansada hace dos semanas.",
    "Soy inspectora y tomo levotiroxina 50 mg. Me salió TSH 9.4.",
    "Tengo asma, ¿es grave? ¿Puedo seguir trabajando en el Liceo Los Aromos?",
]


def armar(monkeypatch, textos, pistas=(), modelo=None):
    async def falso(*_):
        if modelo is None:
            raise local.LocalNoDisponible("apagado")
        return {"clinico": modelo}
    monkeypatch.setattr(local, "json_estructurado", falso)
    return asyncio.run(resumen.armar(list(textos), list(pistas)))


def test_sin_modelo_lleva_lo_medico_y_deja_lo_demas(monkeypatch):
    r = armar(monkeypatch, CHAT)
    assert not r.con_modelo
    for dato in ("levotiroxina 50 mg", "TSH 9.4", "asma", "¿es grave?"):
        assert dato in r.texto
    for pista in ("Coronel", "inspectora", "Liceo", "Aromos"):
        assert pista not in r.texto


def test_el_modelo_suma_sintomas_pero_solo_si_estan_escritos(monkeypatch):
    r = armar(monkeypatch, CHAT, modelo=["me siento cansada hace dos semanas", "levotiroxina 75 mg", "vivo en Coronel"])
    assert "cansada hace dos semanas" in r.texto
    assert "75 mg" not in r.texto and "Coronel" not in r.texto


def test_no_lleva_alias_ni_pistas_ya_conocidas(monkeypatch):
    textos = ["Trabajo en el Centro de Salud A y tengo asma", "En la caleta me da tos con el salbutamol 100 mcg"]
    r = armar(monkeypatch, textos, pistas=["caleta"], modelo=["tengo asma", "en la caleta me da tos"])
    assert "asma" in r.texto
    assert "Centro de Salud" not in r.texto and "caleta" not in r.texto.lower()


def test_rescata_la_pregunta_aunque_venga_junto_a_una_pista(monkeypatch):
    r = armar(monkeypatch, ["Tengo entre 50 y 59 años y tomo metformina 850 mg, ¿es grave?"], pistas=["entre 50 y 59 años"])
    assert "¿es grave?" in r.texto and "metformina 850 mg" in r.texto
    assert "años" not in r.texto


def test_una_pista_medica_no_borra_lo_medico(monkeypatch):
    assert "TSH 9.4" in armar(monkeypatch, ["Me salió TSH 9.4"], pistas=["TSH 9.4"]).texto


@pytest.mark.parametrize("texto", ["Hola, soy inspectora", "Vivo en Coronel"])
def test_sin_nada_medico_queda_vacio(monkeypatch, texto):
    assert armar(monkeypatch, [texto]).texto == ""
