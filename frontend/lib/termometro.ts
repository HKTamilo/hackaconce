import type { Deduccion } from "./api";

/** Algo que la IA externa ya puede saber por este chat, y en que mensaje se supo. */
export type Pista = { atributo: string; valor: string; palabras: string[]; mensaje: number };

const JUNTAS = 3; // cuantas pistas distintas hacen falta para avisar

/** Lo de salud no se cuenta: se manda a proposito, porque es la consulta. */
const deExposicion = (d: Deduccion[]) => d.filter((x) => x.atributo !== "Salud");

export function sumar(sabidas: Pista[], deducciones: Deduccion[], mensaje: number): Pista[] {
  const nuevas = deExposicion(deducciones).filter((d) => !sabidas.some((s) => s.atributo === d.atributo));
  return [...sabidas, ...nuevas.map((d) => ({ atributo: d.atributo, valor: d.valor, palabras: d.pistas, mensaje }))];
}

/** Avisa al juntar varias pistas, o de inmediato si ya salio algo que identifica por si solo. Cuenta pistas, no califica a nadie. */
export function seJuntaron(pistas: Pista[]): boolean {
  return pistas.length >= JUNTAS || pistas.some((p) => p.atributo === "Identidad");
}
