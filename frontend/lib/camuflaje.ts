// Funciones puras: el reemplazo lo hace el codigo, nunca un modelo.

export type Fragmento = {
  inicio: number;
  fin: number;
  texto: string;
  tipo: string;
  origen: "regla" | "modelo";
  accion: "alias" | "generalizar" | "eliminar";
  reemplazo: string;
};

/** Reemplaza en el texto original solo los fragmentos activos. */
export function proteger(original: string, fragmentos: (Fragmento & { activo: boolean })[]): string {
  let salida = "";
  let cursor = 0;
  for (const f of [...fragmentos].sort((a, b) => a.inicio - b.inicio)) {
    if (!f.activo) continue;
    salida += original.slice(cursor, f.inicio) + f.reemplazo;
    cursor = f.fin;
  }
  return salida + original.slice(cursor);
}

export type Trozo = { texto: string; real: boolean };

/** Devuelve los alias a su valor real, solo para mostrarlos en esta pantalla. */
export function rehidratar(respuesta: string, alias: Record<string, string>): Trozo[] {
  const porAlias = new Map(Object.entries(alias).map(([real, a]) => [a.toLowerCase(), real]));
  if (porAlias.size === 0) return [{ texto: respuesta, real: false }];
  const opciones = [...porAlias.keys()]
    .sort((a, b) => b.length - a.length)
    .map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  // El limite evita que «Comuna A» calce dentro de «Comuna Alta».
  const patron = new RegExp(`(?<![\\p{L}\\d])(${opciones.join("|")})(?![\\p{L}\\d])`, "giu");
  return respuesta
    .split(patron)
    .map((t, i) => (i % 2 ? { texto: porAlias.get(t.toLowerCase()) ?? t, real: true } : { texto: t, real: false }))
    .filter((t) => t.texto);
}
