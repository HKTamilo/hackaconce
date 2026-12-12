import type { Fragmento } from "./camuflaje";

const BASE = "http://127.0.0.1:8000";

export type Deduccion = { atributo: string; valor: string; pistas: string[]; confianza: "baja" | "media" | "alta" };
export type Motor = "reglas+modelo" | "solo_reglas";
export type Analisis = { fragmentos: Fragmento[]; deducciones: Deduccion[]; motor: Motor; detalle_motor: string };
export type Perfil = { nombre: string; fuente: string; mensaje: string };
export type Mensaje = { role: "user" | "assistant"; content: string };
export type Respuesta = { texto: string; destino: "claude" | "local"; modelo: string; simulada: boolean };

async function pedir<T>(ruta: string, cuerpo?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(BASE + ruta, cuerpo === undefined ? undefined : {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
  } catch {
    throw new Error("El servidor local no responde. Revisa que el backend esté corriendo en el puerto 8000.");
  }
  if (!r.ok) {
    const detalle = await r.json().then((d) => d.detail, () => null);
    throw new Error(typeof detalle === "string" ? detalle : `Algo falló en el servidor local (${r.status}).`);
  }
  return r.json();
}

export const api = {
  perfiles: () => pedir<Perfil[]>("/api/perfiles"),
  analizar: (texto: string, enviados: string[], alias: Record<string, string>) =>
    pedir<Analisis>("/api/analizar", { texto, enviados, alias }),
  espejo: (texto: string, enviados: string[]) =>
    pedir<{ deducciones: Deduccion[]; motor: Motor }>("/api/espejo", { texto, enviados }),
  chat: (destino: "claude" | "local", mensajes: Mensaje[]) => pedir<Respuesta>("/api/chat", { destino, mensajes }),
};
