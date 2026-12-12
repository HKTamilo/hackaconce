import type { Deduccion, Motor } from "@/lib/api";
import type { Fragmento } from "@/lib/camuflaje";

export type FragmentoEditable = Fragmento & { activo: boolean };

function Lista({ titulo, deducciones, tono }: { titulo: string; deducciones: Deduccion[]; tono: "alerta" | "seguro" }) {
  return (
    <div className={`rounded-xl p-4 ${tono === "alerta" ? "bg-alerta-claro" : "bg-seguro-claro"}`}>
      <h3 className={`font-semibold ${tono === "alerta" ? "text-alerta" : "text-seguro"}`}>{titulo}</h3>
      {deducciones.length === 0 && <p className="mt-2 text-sm">No encontramos pistas. Eso no garantiza que no existan.</p>}
      <ul className="mt-2 space-y-2">
        {deducciones.map((d) => (
          <li key={d.atributo} className="text-base">
            <strong>{d.atributo}:</strong> {d.valor}
            <span className="block text-sm text-suave">Por: {d.pistas.map((p) => `«${p}»`).join(", ")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Props = {
  fragmentos: FragmentoEditable[];
  antes: Deduccion[];
  despues: Deduccion[] | null;
  motor: Motor;
  detalleMotor: string;
  protegido: string;
  ocupado: boolean;
  revisando: boolean;
  onFragmento: (i: number, cambio: Partial<FragmentoEditable>) => void;
  onRevisar: () => void;
  onEnviar: (modo: "protegido" | "local" | "original") => void;
  onVolver: () => void;
};

export function Revision(p: Props) {
  return (
    <section aria-label="Revisión antes de enviar" className="space-y-5 rounded-2xl border border-linea bg-white p-5">
      <div>
        <h2 className="text-xl font-semibold">Antes de enviar, mira qué se puede adivinar de ti</h2>
        <p className="text-sm text-suave">
          Todavía no ha salido nada de tu computador.{" "}
          {p.motor === "solo_reglas"
            ? `Revisión básica: solo reglas (${p.detalleMotor}). Puede pasar por alto más pistas.`
            : `Revisado aquí mismo con ${p.detalleMotor}.`}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Lista titulo={`Tu mensaje original: ${p.antes.length} pistas`} deducciones={p.antes} tono="alerta" />
        {p.despues ? (
          <Lista titulo={`Con protección: ${p.despues.length} pistas`} deducciones={p.despues} tono="seguro" />
        ) : (
          <div className="flex flex-col items-start justify-center gap-3 rounded-xl border border-dashed border-linea p-4">
            <p className="text-sm">{p.revisando ? "Revisando el texto protegido…" : "Cambiaste el texto. Vuelve a revisarlo para ver qué se filtra."}</p>
            {!p.revisando && (
              <button onClick={p.onRevisar} className="rounded-lg border border-seguro px-3 py-1.5 text-sm text-seguro">
                Revisar de nuevo
              </button>
            )}
          </div>
        )}
      </div>

      {p.fragmentos.length > 0 && (
        <div>
          <h3 className="font-semibold">Qué cambiamos</h3>
          <p className="text-sm text-suave">Desmarca lo que quieras dejar tal cual o edita el reemplazo.</p>
          <ul className="mt-2 grid gap-2 md:grid-cols-2">
            {p.fragmentos.map((f, i) => (
              <li key={f.inicio} className="flex items-center gap-2 rounded-lg border border-linea px-3 py-2 text-sm">
                <input type="checkbox" checked={f.activo} aria-label={`Proteger ${f.texto}`} className="size-4 accent-seguro"
                  onChange={(e) => p.onFragmento(i, { activo: e.target.checked })} />
                <span className={`min-w-0 flex-1 break-words ${f.activo ? "text-suave line-through" : ""}`}>{f.texto}</span>
                <span aria-hidden>→</span>
                <input value={f.reemplazo} disabled={!f.activo} aria-label={`Reemplazo de ${f.texto}`}
                  className="min-w-0 flex-1 rounded border border-linea px-2 py-1 disabled:opacity-40"
                  onChange={(e) => p.onFragmento(i, { reemplazo: e.target.value })} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="font-semibold">Esto es exactamente lo que saldría hacia Claude</h3>
        <p data-testid="protegido" className="mt-2 whitespace-pre-wrap rounded-xl border-2 border-seguro p-4">{p.protegido}</p>
        <p className="mt-1 text-sm text-suave">Tus datos de salud sí van incluidos, para que la respuesta te sirva.</p>
      </div>

      <div className="flex flex-col gap-2">
        <button disabled={p.ocupado} onClick={() => p.onEnviar("protegido")} className="rounded-xl bg-seguro px-4 py-3 font-semibold text-white">
          Enviar texto protegido a Claude (recomendado)
        </button>
        <button disabled={p.ocupado} onClick={() => p.onEnviar("local")} className="rounded-xl border border-seguro px-4 py-3 font-semibold text-seguro">
          Responder aquí, sin internet
          <span className="block text-sm font-normal">El modelo local es más limitado: explica términos y ayuda a preparar preguntas.</span>
        </button>
        <div className="flex justify-between gap-4 pt-1 text-sm">
          <button disabled={p.ocupado} onClick={p.onVolver} className="underline">Volver a escribir</button>
          <button disabled={p.ocupado} onClick={() => p.onEnviar("original")} className="text-suave underline">Enviar mi mensaje original</button>
        </div>
      </div>
    </section>
  );
}
