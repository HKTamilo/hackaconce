import assert from "node:assert/strict";
import test from "node:test";
import { proteger, rehidratar, type Fragmento } from "../lib/camuflaje.ts";

const f = (inicio: number, fin: number, reemplazo: string, activo = true) =>
  ({ inicio, fin, texto: "", tipo: "otro", origen: "regla", accion: "alias", reemplazo, activo }) satisfies Fragmento & { activo: boolean };

test("protege solo lo activo y respeta el resto", () => {
  assert.equal(proteger("vivo en Lota y voy al CESFAM Sur", [f(22, 32, "Centro de Salud A"), f(8, 12, "Comuna A", false)]),
    "vivo en Lota y voy al Centro de Salud A");
});

test("rehidrata alias sin tocar palabras parecidas", () => {
  const t = rehidratar("Ve al Centro de Salud A. No a Comuna Alta.", { "CESFAM Lagunillas": "Centro de Salud A", Lota: "Comuna A" });
  assert.equal(t.map((x) => x.texto).join(""), "Ve al CESFAM Lagunillas. No a Comuna Alta.");
  assert.deepEqual(t.filter((x) => x.real).map((x) => x.texto), ["CESFAM Lagunillas"]);
});

test("sin alias devuelve la respuesta igual", () => {
  assert.deepEqual(rehidratar("hola", {}), [{ texto: "hola", real: false }]);
});
