"use client";

import { useState } from "react";
import type { Deduccion, Motor, Proveedor } from "@/lib/api";
import { partir, type FragmentoEditable } from "@/lib/camuflaje";

function Comparacion({ antes, despues, revisando }: { antes: Deduccion[]; despues: Deduccion[] | null; revisando: boolean }) {
  const quedan = new Map(despues?.map((d) => [d.atributo, d]));
  const filas = [...antes, ...(despues ?? []).filter((d) => !antes.some((a) => a.atributo === d.atributo))];
  if (filas.length === 0) return <p className="text-sm">No encontramos pistas. Eso no garantiza que no existan.</p>;
  return (
    <ul className="divide-y divide-linea">
      {filas.map((d) => {
        const queda = quedan.get(d.atributo);
        return (
          <li key={d.atributo} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[1fr_13rem]">
            <div>
              <p><strong>{d.atributo}:</strong> {d.valor}</p>
              <p className="text-sm text-suave">Por {d.pistas.map((p) => `«${p}»`).join(", ")}</p>
            </div>
            <p className="text-sm sm:text-right">
              {!despues ? <span className="text-suave">{revisando ? "Revisando…" : "Sin revisar"}</span>
                : queda ? <span className="inline-block rounded-md bg-marcador-claro px-2 py-1 text-ocre">Todavía se nota{queda.valor !== d.valor && `: ${queda.valor}`}</span>
                : <span className="inline-block rounded-md bg-luz-clara px-2 py-1 font-medium text-oculto">Oculto</span>}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

type Props = {
  texto: string;
  fragmentos: FragmentoEditable[];
  antes: Deduccion[];
  despues: Deduccion[] | null;
  motor: Motor;
  detalleMotor: string;
  protegido: string;
  proveedor: Proveedor | undefined;
  puedeEnviar: boolean;
  localDisponible: boolean;
  ocupado: boolean;
  revisando: boolean;
  onFragmento: (i: number, cambio: Partial<FragmentoEditable>) => void;
  onRevisar: () => void;
  onConectar: () => void;
  onCopiado: () => void;
  onEnviar: (modo: "protegido" | "local" | "original") => void;
  onVolver: () => void;
};

/** Pagina de chat de cada IA. El texto viaja por el portapapeles, no por la URL (las URLs quedan en el historial). */
const PAGINA: Record<string, string> = { claude: "https://claude.ai/new", gemini: "https://gemini.google.com/app", gpt: "https://chatgpt.com/" };

export function Revision(p: Props) {
  const [copiado, setCopiado] = useState<"si" | "error" | null>(null);
  const partes = partir(p.texto, p.fragmentos);
  const nombre = p.proveedor?.nombre ?? "la IA";

  /** Abre la pestaña en el mismo clic (si no, el navegador la bloquea) y deja el texto protegido copiado para pegar. */
  async function copiarYAbrir() {
    const url = p.proveedor && PAGINA[p.proveedor.id];
    if (url) window.open(url, "_blank", "noopener,noreferrer");
    await copiar();
  }

  async function copiar() {
    const ok = await navigator.clipboard.writeText(p.protegido).then(() => true, () => false);
    setCopiado(ok ? "si" : "error");
    if (ok) p.onCopiado();
    setTimeout(() => setCopiado(null), 2500);
  }

  return (
    <section aria-label="Revisión antes de enviar" className="entra overflow-hidden rounded-3xl border border-linea bg-white">
      <header className="px-5 pt-5">
        <h2 className="text-3xl font-bold">Esto se puede adivinar de ti</h2>
        <p className="mt-1 text-sm text-suave">
          Todavía no sale nada de tu computador.{" "}
          {p.motor === "solo_reglas" || p.motor === "reglas+gliner"
            ? <span className="text-ocre">Revisión básica, sin el modelo que deduce pistas: {p.detalleMotor}. Puede pasar por alto pistas.</span>
            : `Revisado aquí mismo con ${p.detalleMotor}.`}
        </p>
      </header>

      <div className="mt-4 grid border-y border-linea md:grid-cols-2">
        <div className="bg-marcador-claro p-5">
          <h3 className="text-sm font-semibold text-ocre">Lo que escribiste</h3>
          <p className="mt-2 whitespace-pre-wrap break-words leading-loose">
            {partes.map((x, k) => x.i === null ? x.original
              : <mark key={k} className={`rounded px-1 py-0.5 text-tinta ${p.fragmentos[x.i].activo ? "bg-marcador" : "bg-transparent underline decoration-dashed"}`}>{x.original}</mark>)}
          </p>
        </div>
        <div className="bg-visor p-5 text-niebla">
          <h3 className="text-sm font-semibold text-luz">Lo que saldría hacia {nombre}</h3>
          <p data-testid="protegido" className="mt-2 whitespace-pre-wrap break-words leading-loose">
            {partes.map((x, k) => x.i === null ? x.saliente
              : <mark key={k} className={`rounded px-1 py-0.5 text-visor ${p.fragmentos[x.i].activo ? "bg-luz" : "bg-marcador"}`}>{x.saliente}</mark>)}
          </p>
          <p className="mt-3 text-sm text-niebla">Tus datos de salud sí van, para que la respuesta te sirva.</p>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-semibold">Pistas encontradas</h3>
            {!p.despues && !p.revisando && (
              <button onClick={p.onRevisar} className="text-sm font-medium text-accion underline">Revisar de nuevo</button>
            )}
          </div>
          <Comparacion antes={p.antes} despues={p.despues} revisando={p.revisando} />
        </div>

        {p.fragmentos.length > 0 && (
          <details className="rounded-xl border border-linea">
            <summary className="px-4 py-3 font-medium">{p.fragmentos.length === 1 ? "Ajustar el cambio" : `Ajustar los ${p.fragmentos.length} cambios`}</summary>
            <ul className="divide-y divide-linea border-t border-linea px-4">
              {p.fragmentos.map((f, i) => (
                <li key={f.inicio} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 text-base sm:flex-nowrap">
                  <label className="flex min-w-0 flex-1 basis-full items-center gap-3 sm:basis-0">
                    <input type="checkbox" checked={f.activo} aria-label={`Proteger ${f.texto}`} className="size-5 shrink-0 accent-accion"
                      onChange={(e) => p.onFragmento(i, { activo: e.target.checked })} />
                    <span className="min-w-0 break-words">{f.texto}</span>
                  </label>
                  <input value={f.reemplazo} disabled={!f.activo} aria-label={`Reemplazo de ${f.texto}`}
                    className="min-w-0 flex-1 rounded-lg border border-linea px-3 py-1.5 disabled:opacity-40"
                    onChange={(e) => p.onFragmento(i, { reemplazo: e.target.value })} />
                </li>
              ))}
            </ul>
          </details>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <button disabled={p.ocupado} onClick={() => void copiarYAbrir()}
            className="rounded-xl bg-accion px-4 py-3 font-semibold text-white hover:bg-poleron">
            {copiado === "si" ? `Copiado: pégalo en ${nombre}` : copiado === "error" ? "No se pudo copiar" : `Copiar y abrir ${nombre}`}
          </button>
          <button disabled={p.ocupado || !p.localDisponible} onClick={() => p.onEnviar("local")}
            className="rounded-xl border-2 border-accion px-4 py-3 font-semibold text-accion hover:bg-luz-clara">
            Responder aquí, sin internet
          </button>
        </div>
        <p className="text-sm text-suave">
          {p.localDisponible
            ? "La respuesta sin internet es más limitada: explica términos y ayuda a preparar preguntas para tu médico."
            : "Para responder sin internet, Ollama debe estar corriendo con el modelo local."}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-linea pt-4 text-sm">
          <button disabled={p.ocupado} onClick={p.onVolver} className="font-medium underline">Editar mensaje</button>
          <button onClick={() => void copiar()} className="font-medium underline">
            {copiado === "si" ? "Copiado" : copiado === "error" ? "No se pudo copiar" : "Copiar texto protegido"}
          </button>
        </div>
      </div>
    </section>
  );
}
