import { seJuntaron, type Pista } from "@/lib/termometro";

const CORTO: Record<string, string> = {
  "Dónde vive": "Zona", "Trabajo o estudio": "Trabajo", "Lugares que frecuenta": "Lugares", "Situación económica": "Economía",
  "Fechas exactas": "Fechas", Otro: "Otra pista",
};

type Props = {
  /** Lo que ya salio, mas lo que sumaria el mensaje en revision. */
  pistas: Pista[];
  /** Cuantas de ellas ya salieron; el resto todavia se puede evitar. */
  salieron: number;
  nombre: string;
  ocupado: boolean;
  onAislar: () => void;
};

export function Termometro({ pistas, salieron, nombre, ocupado, onAislar }: Props) {
  const alerta = seJuntaron(pistas);
  const vacias = Math.max(0, 3 - pistas.length);
  return (
    <section aria-label="Pistas que ha juntado este chat"
      className={`mb-2 rounded-2xl border-2 bg-white p-3 sm:p-4 ${alerta ? "border-marcador" : "border-linea"}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="font-semibold">Lo que {nombre} puede ir juntando de ti</h2>
        {!alerta && pistas.length > 0 && (
          <button disabled={ocupado} onClick={onAislar} className="text-sm font-medium text-accion underline">Aislar en hilo limpio</button>
        )}
      </div>

      <div className="mt-2 flex items-center">
        <span aria-hidden className={`z-10 size-12 shrink-0 rounded-full border-[5px] border-linea ${pistas.length === 0 ? "bg-white/70" : "bg-marcador"}`} />
        <ul className="-ml-8 flex min-w-0 flex-1 min-h-11 gap-1 rounded-full bg-linea py-1 pl-9 pr-1">
          {pistas.map((p, i) => (
            <li key={p.atributo} title={p.valor}
              className={`entra min-w-0 flex-1 rounded-full px-2 py-0.5 text-center leading-tight ${i < salieron ? "bg-marcador text-visor" : "border-2 border-dashed border-ocre/50 bg-marcador-claro text-ocre"}`}>
              <span className="block truncate text-sm font-semibold">{CORTO[p.atributo] ?? p.atributo}</span>
              <span className="block truncate text-xs">{i < salieron ? `mensaje ${p.mensaje}` : "se sumaría"}</span>
            </li>
          ))}
          {Array.from({ length: vacias }, (_, i) => <li key={i} aria-hidden className="flex-1 rounded-full bg-white/70" />)}
        </ul>
      </div>

      {pistas.length === 0 && <p className="mt-2 text-sm text-suave">Hasta ahora no reconocimos pistas en lo que enviaste. Lo de salud no se cuenta: lo mandas a propósito.</p>}
      {alerta && (
        <div className="entra mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 basis-64 text-sm">
            {pistas.length > 1 ? "Juntas, estas pistas pueden apuntar a ti aunque cada una parezca inofensiva." : "Este dato te identifica por sí solo."}
            {" "}Puedes seguir en un chat nuevo, solo con lo médico.
          </p>
          <button disabled={ocupado} onClick={onAislar} className="rounded-xl bg-accion px-4 py-2.5 font-semibold text-white hover:bg-poleron">
            Aislar en hilo limpio
          </button>
        </div>
      )}
    </section>
  );
}
