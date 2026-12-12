import type { Deduccion, Tipo } from "./api";
import type { Gesto } from "./cara";

const NOMBRE: Record<Tipo, string> = {
  rut: "un RUT", telefono: "un teléfono", correo: "un correo", direccion: "una dirección", nombre: "un nombre",
  institucion: "una institución", ocupacion: "un trabajo", comuna: "una comuna", fecha: "una fecha", edad: "una edad",
  otro: "otro dato",
};
const ORDEN = Object.keys(NOMBRE) as Tipo[]; // lo que mas identifica va primero

export function enumerar(partes: string[]): string {
  return partes.length < 2 ? partes.join("") : `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}`;
}

type Situacion = {
  error: boolean;
  trabajando: boolean;
  /** Tipos de dato que las reglas ven en lo que se esta escribiendo. */
  escritos: Tipo[];
  /** La revision abierta, si hay una. */
  revision: { sinProteger: number; despues: Deduccion[] | null; basica: boolean } | null;
  /** Nombres de las pistas que este chat ya junto, si son suficientes para avisar. */
  juntas: string[];
};
export type Reaccion = { gesto: Gesto; dicho: string | null };

/** Que cara pone la mascota y que dice. Habla de los datos del mensaje, nunca de la persona. */
export function reaccionar({ error, trabajando, escritos, revision, juntas }: Situacion): Reaccion {
  if (trabajando) return { gesto: "leyendo", dicho: null };
  if (error) return { gesto: "triste", dicho: null };
  if (revision) {
    const n = revision.sinProteger;
    if (n > 0) return { gesto: "alerta", dicho: n === 1 ? "¡Ojo! Dejaste 1 dato sin proteger." : `¡Ojo! Dejaste ${n} datos sin proteger.` };
    if (juntas.length > 0) return { gesto: "preocupado", dicho: `Sumando los mensajes de este chat, ya se nota: ${enumerar(juntas)}.` };
    if (!revision.despues) return { gesto: "feliz", dicho: null };
    // Lo de salud se deja a proposito: sin eso la respuesta no sirve.
    const quedan = revision.despues.filter((d) => d.atributo !== "Salud").map((d) => d.atributo.toLowerCase());
    if (quedan.length > 0) return { gesto: "preocupado", dicho: `Todavía se nota: ${enumerar(quedan)}.` };
    if (revision.basica) return { gesto: "feliz", dicho: "No veo más pistas, pero esta revisión es básica." };
    return { gesto: "contento", dicho: "¡Bien! Fuera de lo de salud, no encontré más pistas." };
  }
  if (escritos.length > 0) {
    const orden = ORDEN.filter((t) => escritos.includes(t)).map((t) => NOMBRE[t]);
    const lista = orden.length > 3 ? [...orden.slice(0, 3), "más datos"] : orden;
    return { gesto: "alerta", dicho: `¡Ojo! Veo ${enumerar(lista)}. Revísalo antes de enviar.` };
  }
  if (juntas.length > 0) return { gesto: "preocupado", dicho: "Este chat ya juntó varias pistas. Mejor sigamos en uno limpio." };
  return { gesto: "feliz", dicho: null };
}
