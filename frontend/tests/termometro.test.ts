import assert from "node:assert/strict";
import { test } from "node:test";
import { reaccionar } from "../lib/reaccion.ts";
import { seJuntaron, sumar } from "../lib/termometro.ts";

const d = (atributo: string) => ({ atributo, valor: "x", pistas: ["x"], confianza: "alta" as const });

test("junta pistas de varios mensajes, recuerda en cuál salió cada una y no cuenta lo de salud", () => {
  let p = sumar([], [d("Dónde vive"), d("Salud")], 1);
  p = sumar(p, [d("Dónde vive"), d("Trabajo o estudio")], 2);
  assert.deepEqual(p.map((x) => [x.atributo, x.mensaje]), [["Dónde vive", 1], ["Trabajo o estudio", 2]]);
  assert.equal(seJuntaron(p), false);
  assert.equal(seJuntaron(sumar(p, [d("Edad")], 3)), true);
});

test("un dato que identifica por sí solo avisa de inmediato", () => {
  assert.equal(seJuntaron(sumar([], [d("Identidad")], 1)), true);
});

test("la mascota se preocupa cuando el chat ya juntó pistas", () => {
  const r = reaccionar({ error: false, trabajando: false, escritos: [], revision: null, juntas: ["edad", "familia", "trabajo"] });
  assert.equal(r.gesto, "preocupado");
});
