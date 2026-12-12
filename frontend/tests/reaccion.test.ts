import assert from "node:assert/strict";
import { test } from "node:test";
import { reaccionar } from "../lib/reaccion.ts";

const calma = { error: false, trabajando: false, escritos: [], revision: null, juntas: [] };
const pista = (atributo: string) => ({ atributo, valor: "x", pistas: ["x"], confianza: "alta" as const });

test("se alarma con lo que se escribe, partiendo por lo que más identifica", () => {
  assert.deepEqual(reaccionar({ ...calma, escritos: ["edad", "rut"] }),
    { gesto: "alerta", dicho: "¡Ojo! Veo un RUT y una edad. Revísalo antes de enviar." });
  assert.equal(reaccionar(calma).gesto, "feliz");
});

test("celebra solo si fuera de lo de salud no queda nada y la revisión fue completa", () => {
  const revision = { sinProteger: 0, despues: [pista("Salud")], basica: false };
  assert.equal(reaccionar({ ...calma, revision }).gesto, "contento");
  assert.equal(reaccionar({ ...calma, revision: { ...revision, basica: true } }).gesto, "feliz");
  assert.deepEqual(reaccionar({ ...calma, revision: { ...revision, despues: [pista("Edad"), pista("Lugar")] } }),
    { gesto: "preocupado", dicho: "Todavía se nota: edad y lugar." });
});

test("dejar un dato sin proteger alarma aunque antes estuviera todo bien", () => {
  assert.equal(reaccionar({ ...calma, revision: { sinProteger: 1, despues: [], basica: false } }).gesto, "alerta");
});
