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

export type FragmentoEditable = Fragmento & { activo: boolean };

/** Un pedazo del mensaje: `i` apunta al fragmento, o es null si es texto comun. */
export type Parte = { original: string; saliente: string; i: number | null };

/** Parte el mensaje en texto comun y fragmentos, en orden. */
export function partir(original: string, fragmentos: FragmentoEditable[]): Parte[] {
  const partes: Parte[] = [];
  let cursor = 0;
  const comun = (hasta: number) => {
    const t = original.slice(cursor, hasta);
    if (t) partes.push({ original: t, saliente: t, i: null });
  };
  for (const [i, f] of [...fragmentos.entries()].sort((a, b) => a[1].inicio - b[1].inicio)) {
    comun(f.inicio);
    const t = original.slice(f.inicio, f.fin);
    partes.push({ original: t, saliente: f.activo ? f.reemplazo : t, i });
    cursor = f.fin;
  }
  comun(original.length);
  return partes;
}

/** El texto que saldria a internet: solo cambia los fragmentos activos. */
export function proteger(original: string, fragmentos: FragmentoEditable[]): string {
  return partir(original, fragmentos).map((p) => p.saliente).join("");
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
