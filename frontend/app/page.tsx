"use client";

import { useEffect, useRef, useState } from "react";
import { api, type Analisis, type Deduccion, type Mensaje, type Perfil } from "@/lib/api";
import { proteger, rehidratar } from "@/lib/camuflaje";
import { Revision, type FragmentoEditable } from "./Revision";

type Modo = "protegido" | "original" | "local";
type Turno = { modo: Modo; original: string; enviado: string; respuesta: string; modelo: string; simulada: boolean };
type EnRevision = {
  texto: string;
  analisis: Analisis;
  fragmentos: FragmentoEditable[];
  despues: Deduccion[] | null;
};

// Todo el estado vive en memoria: al cerrar o limpiar, desaparece.
export default function Pagina() {
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [borrador, setBorrador] = useState("");
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [alias, setAlias] = useState<Record<string, string>>({});
  const [rev, setRev] = useState<EnRevision | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [revisando, setRevisando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const edicion = useRef(0); // descarta respuestas que llegan despues de otro cambio

  useEffect(() => {
    api.perfiles().then(setPerfiles, (e: Error) => setError(e.message));
  }, []);

  // Solo lo que de verdad salio a la nube: lo respondido en local nunca se suma.
  const enLaNube = turnos.filter((t) => t.modo !== "local");
  const enviados = enLaNube.map((t) => t.enviado);
  const protegido = rev ? proteger(rev.texto, rev.fragmentos) : "";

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
    if (!texto) return;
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
    setRevisando(false);
    setError(null);
    setOcupado(modo === "local" ? "Respondiendo en este computador…" : "Esperando a Claude…");
    const enviado = modo === "protegido" ? protegido : rev.texto;
    const previos: Mensaje[] = (modo === "local" ? turnos : enLaNube).flatMap((t) => [
      { role: "user", content: modo === "local" ? t.original : t.enviado },
      { role: "assistant", content: t.respuesta },
    ]);
    try {
      const r = await api.chat(modo === "local" ? "local" : "claude", [...previos, { role: "user", content: enviado }]);
      if (n !== edicion.current) return;
      if (modo === "protegido") {
        const nuevos = rev.fragmentos.filter((f) => f.activo && f.accion === "alias" && f.reemplazo.trim());
        setAlias((a) => ({ ...a, ...Object.fromEntries(nuevos.map((f) => [f.texto, f.reemplazo])) }));
      }
      setTurnos((t) => [...t, { modo, original: rev.texto, enviado, respuesta: r.texto, modelo: r.modelo, simulada: r.simulada }]);
      setRev(null);
      setBorrador("");
    } catch (e) {
      if (n === edicion.current) setError((e as Error).message);
    } finally {
      if (n === edicion.current) setOcupado(null);
    }
  }

  function limpiar() {
    edicion.current++;
    setTurnos([]);
    setAlias({});
    setRev(null);
    setBorrador("");
    setError(null);
    setOcupado(null);
    setRevisando(false);
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Chat Seguro</h1>
          <p className="text-suave">Mira qué revela tu mensaje antes de enviarlo a una IA.</p>
        </div>
        {(turnos.length > 0 || rev) && (
          <button onClick={limpiar} className="shrink-0 rounded-lg border border-linea bg-white px-3 py-2 text-sm">Borrar todo</button>
        )}
      </header>

      {turnos.map((t, i) => (
        <article key={i} className="space-y-3">
          <div className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl bg-seguro px-4 py-3 text-white">{t.original}</div>
          <div className="max-w-[92%] rounded-2xl border border-linea bg-white px-4 py-3">
            <p className="mb-2 text-sm text-suave">
              {t.simulada ? "Respuesta simulada" : t.modo === "local" ? `${t.modelo}, en este computador` : t.modelo}
            </p>
            <p className="whitespace-pre-wrap">
              {rehidratar(t.respuesta, t.modo === "local" ? {} : alias).map((x, j) =>
                x.real ? <mark key={j} title="Dato repuesto solo en tu pantalla" className="rounded bg-seguro-claro px-1 text-tinta">{x.texto}</mark> : x.texto)}
            </p>
            <p className="mt-3 border-t border-linea pt-2 text-sm">Una IA puede equivocarse y no reemplaza a tu equipo de salud.</p>
            <details className="mt-2 text-sm text-suave">
              <summary className="cursor-pointer">¿Qué salió de mi computador?</summary>
              <p className="mt-1 whitespace-pre-wrap">{t.modo === "local" ? "Nada. La respuesta se generó aquí." : t.enviado}</p>
            </details>
          </div>
        </article>
      ))}

      {error && <p role="alert" className="rounded-xl bg-alerta-claro px-4 py-3 text-alerta">{error}</p>}

      {rev ? (
        <Revision fragmentos={rev.fragmentos} antes={rev.analisis.deducciones} despues={rev.despues}
          motor={rev.analisis.motor} detalleMotor={rev.analisis.detalle_motor} protegido={protegido}
          ocupado={ocupado !== null} revisando={revisando} onFragmento={cambiarFragmento}
          onRevisar={() => void revisarProtegido(protegido, ++edicion.current)}
          onEnviar={(m) => void enviar(m)} onVolver={() => { edicion.current++; setRevisando(false); setRev(null); }} />
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); void analizar(); }} className="space-y-3 rounded-2xl border border-linea bg-white p-5">
          <label htmlFor="mensaje" className="font-semibold">¿Qué quieres preguntar?</label>
          <textarea id="mensaje" rows={5} maxLength={8000} value={borrador} onChange={(e) => setBorrador(e.target.value)}
            disabled={ocupado !== null} className="w-full rounded-xl border border-linea p-3" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {perfiles.map((p) => (
                <button key={p.nombre} type="button" title={p.fuente} disabled={ocupado !== null} onClick={() => setBorrador(p.mensaje)}
                  className="rounded-full border border-linea px-3 py-1 text-sm">{p.nombre}</button>
              ))}
            </div>
            <button disabled={ocupado !== null || !borrador.trim()} className="rounded-xl bg-seguro px-5 py-2.5 font-semibold text-white">
              Revisar mensaje
            </button>
          </div>
        </form>
      )}

      {ocupado && <p role="status" className="text-center text-suave">{ocupado}</p>}
    </main>
  );
}
