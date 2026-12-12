import type { Fragmento } from "./camuflaje";

const BASE = "http://127.0.0.1:8000";

export type Deduccion = { atributo: string; valor: string; pistas: string[]; confianza: "baja" | "media" | "alta" };
export type Tipo =
  | "rut" | "telefono" | "correo" | "direccion" | "fecha" | "nombre" | "comuna" | "institucion" | "ocupacion" | "edad" | "otro";
export type Motor = "reglas+gliner+modelo" | "reglas+gliner" | "reglas+modelo" | "solo_reglas";
export type Analisis = { fragmentos: Fragmento[]; deducciones: Deduccion[]; motor: Motor; detalle_motor: string };
export type Perfil = { nombre: string; fuente: string; mensaje: string };
export type Mensaje = { role: "user" | "assistant"; content: string };
export type ProveedorId = "claude" | "gemini" | "gpt";
export type Respuesta = { texto: string; destino: ProveedorId | "local"; modelo: string; simulada: boolean };
export type Proveedor = { id: ProveedorId; nombre: string; empresa: string; modelo: string; conectado: boolean };
export type Estado = {
  proveedores: Proveedor[];
  local: { disponible: boolean; modelo: string; detalle: string };
  simulado: boolean;
};

async function pedir<T>(ruta: string, cuerpo?: unknown, metodo = cuerpo === undefined ? "GET" : "POST"): Promise<T> {
  let r: Response;
  try {
    r = await fetch(BASE + ruta, {
      method: metodo,
      ...(cuerpo !== undefined && { headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) }),
    });
  } catch {
    throw new Error("El servidor local no responde. Revisa que el backend esté corriendo en el puerto 8000.");
  }
  if (!r.ok) {
    const detalle = await r.json().then((d) => d.detail, () => null);
    throw new Error(typeof detalle === "string" ? detalle : `Algo falló en el servidor local (${r.status}).`);
  }
  return r.status === 204 ? (undefined as T) : r.json();
}

export const api = {
  estado: () => pedir<Estado>("/api/estado"),
  conectar: (p: ProveedorId, clave: string) => pedir<void>(`/api/conexion/${p}`, { clave }),
  desconectar: (p: ProveedorId) => pedir<void>(`/api/conexion/${p}`, undefined, "DELETE"),
  perfiles: () => pedir<Perfil[]>("/api/perfiles"),
  detectar: (texto: string) => pedir<Tipo[]>("/api/detectar", { texto }),
  analizar: (texto: string, enviados: string[], alias: Record<string, string>) =>
    pedir<Analisis>("/api/analizar", { texto, enviados, alias }),
  espejo: (texto: string, enviados: string[]) =>
    pedir<{ deducciones: Deduccion[]; motor: Motor }>("/api/espejo", { texto, enviados }),
  resumen: (textos: string[], pistas: string[]) =>
    pedir<{ texto: string; con_modelo: boolean }>("/api/resumen", { textos, pistas }),
  chat: (destino: ProveedorId | "local", mensajes: Mensaje[]) => pedir<Respuesta>("/api/chat", { destino, mensajes }),
};
