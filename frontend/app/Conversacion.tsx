"use client";

import { useEffect, useId, useRef, useState } from "react";
import { api, type Analisis, type Deduccion, type Estado, type Mensaje, type Perfil, type ProveedorId } from "@/lib/api";
import { proteger, rehidratar, type FragmentoEditable } from "@/lib/camuflaje";
import { Revision } from "./Revision";

type Modo = "protegido" | "original" | "local";
type Turno = { modo: Modo; original: string; enviado: string; respuesta: string; quien: string; simulada: boolean };
type EnRevision = { texto: string; analisis: Analisis; fragmentos: FragmentoEditable[]; despues: Deduccion[] | null };

type Props = {
  visible: boolean;
  estado: Estado | null;
  perfiles: Perfil[];
  onConectar: (p: ProveedorId) => void;
  onTitulo: (titulo: string) => void;
};

/** Un chat. Todo vive en memoria: al borrarlo o cerrar la pagina, desaparece. */
export function Conversacion({ visible, estado, perfiles, onConectar, onTitulo }: Props) {
  const [borrador, setBorrador] = useState("");
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [alias, setAlias] = useState<Record<string, string>>({});
  const [rev, setRev] = useState<EnRevision | null>(null);
  const [elegido, setElegido] = useState<ProveedorId | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [revisando, setRevisando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const edicion = useRef(0); // descarta respuestas que llegan despues de otro cambio
  const campo = useId();
  const fin = useRef<HTMLDivElement>(null);

  // Solo lo que de verdad salio a internet: lo respondido en local nunca se suma.
  const enLaNube = turnos.filter((t) => t.modo !== "local");
  const enviados = enLaNube.map((t) => t.enviado);
  const protegido = rev ? proteger(rev.texto, rev.fragmentos) : "";
  const id = elegido ?? estado?.proveedores.find((p) => p.conectado)?.id ?? "claude";
  const proveedor = estado?.proveedores.find((p) => p.id === id);
  const vacio = turnos.length === 0 && !rev;

  const hayRevision = rev !== null;
  useEffect(() => {
    if (visible && (turnos.length > 0 || hayRevision)) fin.current?.scrollIntoView({ block: hayRevision ? "start" : "end" });
  }, [visible, turnos.length, hayRevision]);

  async function revisarProtegido(texto: string, n: number) {
    setRevisando(true);
    try {
      const r = await api.espejo(texto, enviados);
      if (n === edicion.current) setRev((v) => v && { ...v, despues: r.deducciones });
    } catch (e) {
      if (n === edicion.current) setError((e as Error).message);
    } finally {
      if (n === edicion.current) setRevisando(false);
    }
  }

  async function analizar() {
    const texto = borrador.trim();
    if (!texto || ocupado) return;
    setError(null);
    setOcupado("Revisando tu mensaje en este computador…");
    const n = ++edicion.current;
    try {
      const analisis = await api.analizar(texto, enviados, alias);
      if (n !== edicion.current) return;
      const fragmentos = analisis.fragmentos.map((f) => ({ ...f, activo: true }));
      setRev({ texto, analisis, fragmentos, despues: null });
      void revisarProtegido(proteger(texto, fragmentos), n);
    } catch (e) {
      if (n === edicion.current) setError((e as Error).message);
    } finally {
      if (n === edicion.current) setOcupado(null);
    }
  }

  function cambiarFragmento(i: number, cambio: Partial<FragmentoEditable>) {
    edicion.current++;
    setRevisando(false);
    setRev((v) => v && { ...v, despues: null, fragmentos: v.fragmentos.map((f, j) => (j === i ? { ...f, ...cambio } : f)) });
  }

  async function enviar(modo: Modo) {
    if (!rev) return;
    const n = ++edicion.current;
    const local = modo === "local";
    setRevisando(false);
    setError(null);
    setOcupado(local ? "Respondiendo en este computador…" : `Esperando a ${proveedor?.nombre ?? "la IA"}…`);
    const enviado = modo === "protegido" ? protegido : rev.texto;
    const previos: Mensaje[] = (local ? turnos : enLaNube).flatMap((t) => [
      { role: "user", content: local ? t.original : t.enviado },
      { role: "assistant", content: t.respuesta },
    ]);
    try {
      const r = await api.chat(local ? "local" : id, [...previos, { role: "user", content: enviado }]);
      if (n !== edicion.current) return;
      if (modo === "protegido") {
        const nuevos = rev.fragmentos.filter((f) => f.activo && f.accion === "alias" && f.reemplazo.trim());
        setAlias((a) => ({ ...a, ...Object.fromEntries(nuevos.map((f) => [f.texto, f.reemplazo])) }));
      }
      if (!local) setElegido(id); // el chat queda atado a esta IA
      if (turnos.length === 0) onTitulo(protegido); // la lista lateral nunca muestra los datos reales
      const quien = r.simulada ? "Respuesta simulada" : local ? `${r.modelo}, en este computador` : `${proveedor?.nombre} (${r.modelo})`;
      setTurnos((t) => [...t, { modo, original: rev.texto, enviado, respuesta: r.texto, quien, simulada: r.simulada }]);
      setRev(null);
      setBorrador("");
    } catch (e) {
      if (n === edicion.current) setError((e as Error).message);
    } finally {
      if (n === edicion.current) setOcupado(null);
    }
  }

  return (
    <div hidden={!visible} className="h-full overflow-y-auto">
      <div className={`mx-auto flex min-h-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-8 ${vacio ? "justify-center" : ""}`}>
        {vacio && (
          <header className="max-w-2xl">
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Borrar tu nombre no te hace anónimo</h1>
            <p className="mt-3 text-lg text-suave">Escribe tu consulta. Antes de enviarla te mostramos qué podría adivinar una IA y la protegemos contigo.</p>
          </header>
        )}

        {turnos.map((t, i) => (
          <article key={i} className="space-y-3">
            <div className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-bosque px-4 py-3 text-white">{t.original}</div>
            <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-linea bg-white px-5 py-4">
              <p className="text-sm font-medium text-suave">{t.quien}</p>
              <p className="mt-1 whitespace-pre-wrap break-words">
                {rehidratar(t.respuesta, t.modo === "local" ? {} : alias).map((x, j) =>
                  x.real ? <mark key={j} title="Dato repuesto solo en tu pantalla" className="rounded bg-menta px-1 text-tinta">{x.texto}</mark> : x.texto)}
              </p>
              <p className="mt-3 border-t border-linea pt-3 text-sm">Una IA puede equivocarse y no reemplaza a tu equipo de salud.</p>
              <details className="mt-1 text-sm text-suave">
                <summary>¿Qué salió de mi computador?</summary>
                <p className="mt-1 whitespace-pre-wrap break-words rounded-lg bg-fondo p-3">
                  {t.modo === "local" ? "Nada. La respuesta se generó aquí." : t.simulada ? `Nada, es una simulación. Habría salido: ${t.enviado}` : t.enviado}
                </p>
              </details>
            </div>
          </article>
        ))}

        <div ref={fin} className="scroll-m-6" />

        {rev && (
          <Revision texto={rev.texto} fragmentos={rev.fragmentos} antes={rev.analisis.deducciones} despues={rev.despues}
            motor={rev.analisis.motor} detalleMotor={rev.analisis.detalle_motor} protegido={protegido} proveedor={proveedor}
            puedeEnviar={Boolean(estado?.simulado || proveedor?.conectado)} localDisponible={Boolean(estado?.local.disponible)}
            ocupado={ocupado !== null} revisando={revisando} onFragmento={cambiarFragmento}
            onRevisar={() => void revisarProtegido(protegido, ++edicion.current)} onConectar={() => onConectar(id)}
            onEnviar={(m) => void enviar(m)} onVolver={() => { edicion.current++; setRevisando(false); setRev(null); }} />
        )}

        {error && <p role="alert" className="rounded-xl bg-alerta-claro px-4 py-3 text-alerta">{error}</p>}
        {ocupado && <p role="status" className="text-suave">{ocupado}</p>}

        {!rev && (
          <form onSubmit={(e) => { e.preventDefault(); void analizar(); }} className={`rounded-2xl border border-linea bg-white p-3 ${vacio ? "" : "mt-auto"}`}>
            <label htmlFor={campo} className="sr-only">Tu consulta</label>
            <textarea id={campo} rows={vacio ? 5 : 3} maxLength={8000} value={borrador} disabled={ocupado !== null}
              placeholder="Pega tu examen o escribe tu duda" onChange={(e) => setBorrador(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void analizar(); } }}
              className="w-full resize-y rounded-lg px-2 py-1.5 placeholder:text-suave" />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              {enLaNube.length > 0 ? (
                <p className="px-2 text-sm text-suave">Este chat conversa con {proveedor?.nombre}. Para usar otra IA, abre uno nuevo.</p>
              ) : (
                <div role="group" aria-label="IA de destino" className="flex gap-1 rounded-xl bg-fondo p-1">
                  {estado?.proveedores.map((p) => (
                    <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => setElegido(p.id)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${p.id === id ? "bg-white shadow-sm" : "text-suave"}`}>{p.nombre}</button>
                  ))}
                </div>
              )}
              <button disabled={ocupado !== null || !borrador.trim()} className="rounded-xl bg-seguro px-5 py-2.5 font-semibold text-white hover:bg-bosque-claro">
                Revisar mensaje
              </button>
            </div>
          </form>
        )}

        {vacio && perfiles.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-suave">Probar con un caso ficticio:</span>
            {perfiles.map((p) => (
              <button key={p.nombre} title={p.fuente} disabled={ocupado !== null} onClick={() => setBorrador(p.mensaje)}
                className="rounded-full border border-linea bg-white px-3 py-1.5 font-medium hover:border-seguro">{p.nombre}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
