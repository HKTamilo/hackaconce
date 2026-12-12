"use client";

import { useEffect, useId, useRef, useState } from "react";
import { api, type Analisis, type Deduccion, type Estado, type Mensaje, type Perfil, type ProveedorId, type Tipo } from "@/lib/api";
import { proteger, type FragmentoEditable } from "@/lib/camuflaje";
import { reaccionar } from "@/lib/reaccion";
import { seJuntaron, sumar, type Pista } from "@/lib/termometro";
import { Mascota } from "./Mascota";
import { Revision } from "./Revision";
import { Termometro } from "./Termometro";

type Modo = "protegido" | "original" | "local";
type Turno = { modo: Modo; original: string; enviado: string; respuesta: string; quien: string; simulada: boolean };
type EnRevision = { texto: string; analisis: Analisis; fragmentos: FragmentoEditable[]; despues: Deduccion[] | null };

/** Un hilo limpio parte con el resumen medico de otro chat y sigue con la misma IA. */
export type Inicio = { texto: string; proveedor: ProveedorId };

type Props = {
  visible: boolean;
  inicio?: Inicio;
  estado: Estado | null;
  perfiles: Perfil[];
  onConectar: (p: ProveedorId) => void;
  onTitulo: (titulo: string) => void;
  onUso: (usado: boolean) => void;
  onAislar: (inicio: Inicio) => void;
};

const INTRO = "Escribe tu consulta. Antes de enviarla te mostramos qué podría adivinar una IA y la protegemos contigo.";
const INTRO_LIMPIO = "Revisa el resumen y corrígelo. Si la edad importa para tu consulta, agrégala. Lo que ya enviaste en el otro chat sigue allá: esto solo evita arrastrarlo.";
const GLOBO = "entra w-fit rounded-2xl rounded-br-md border-2 border-poleron bg-white px-4 py-2.5 font-medium text-poleron";

/** Un chat. Todo vive en memoria: al borrarlo o cerrar la pagina, desaparece. */
export function Conversacion({ visible, inicio, estado, perfiles, onConectar, onTitulo, onUso, onAislar }: Props) {
  const [borrador, setBorrador] = useState(inicio?.texto ?? "");
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [alias, setAlias] = useState<Record<string, string>>({});
  const [rev, setRev] = useState<EnRevision | null>(null);
  const [elegido, setElegido] = useState<ProveedorId | null>(inicio?.proveedor ?? null);
  const [sabidas, setSabidas] = useState<Pista[]>([]); // lo que ya salio a internet en este chat
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [revisando, setRevisando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [escritos, setEscritos] = useState<Tipo[]>([]);
  const edicion = useRef(0); // descarta respuestas que llegan despues de otro cambio
  const campo = useId();
  const fin = useRef<HTMLDivElement>(null);
  const fondo = useRef<HTMLDivElement>(null);

  // Solo lo que de verdad salio a internet: lo respondido en local nunca se suma.
  const enLaNube = turnos.filter((t) => t.modo !== "local");
  const enviados = enLaNube.map((t) => t.enviado);
  const protegido = rev ? proteger(rev.texto, rev.fragmentos) : "";
  const id = elegido ?? estado?.proveedores.find((p) => p.conectado)?.id ?? "claude";
  const proveedor = estado?.proveedores.find((p) => p.id === id);
  const vacio = turnos.length === 0 && !rev;

  const pistas = rev?.despues && enLaNube.length > 0 ? sumar(sabidas, rev.despues, enLaNube.length + 1) : sabidas;
  const { gesto, dicho } = reaccionar({
    juntas: seJuntaron(pistas) ? pistas.map((p) => p.atributo.toLowerCase()) : [],
    error: error !== null,
    trabajando: ocupado !== null || revisando,
    escritos,
    revision: rev && {
      sinProteger: rev.fragmentos.filter((f) => !f.activo).length,
      despues: rev.despues,
      basica: rev.analisis.motor === "solo_reglas" || rev.analisis.motor === "reglas+gliner",
    },
  });

  // Avisa mientras se escribe. Solo usa las reglas del servidor local: nada sale de este computador.
  useEffect(() => {
    const texto = borrador.trim();
    if (!texto) return setEscritos([]);
    let vigente = true;
    const espera = setTimeout(() => {
      api.detectar(texto).then((t) => vigente && setEscritos(t), () => vigente && setEscritos([]));
    }, 350);
    return () => {
      vigente = false;
      clearTimeout(espera);
    };
  }, [borrador]);

  // Avisa a la lista si este chat ya tiene algo escrito, para que «Nuevo chat» no vuelva a este mismo.
  const hayRevision = rev !== null;
  const conContenido = borrador.trim() !== "" || hayRevision || turnos.length > 0;
  useEffect(() => { onUso(conContenido); }, [conContenido, onUso]);

  useEffect(() => {
    if (!visible || (turnos.length === 0 && !hayRevision)) return;
    if (hayRevision) fin.current?.scrollIntoView({ block: "start" });
    else fondo.current?.scrollIntoView({ block: "end" });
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
    const enviado = modo === "original" ? rev.texto : protegido; // la IA local también recibe el texto protegido
    const previos: Mensaje[] = (local ? turnos : enLaNube).flatMap((t) => [
      { role: "user", content: t.enviado },
      { role: "assistant", content: t.respuesta },
    ]);
    try {
      const r = await api.chat(local ? "local" : id, [...previos, { role: "user", content: enviado }]);
      if (n !== edicion.current) return;
      if (modo !== "original") {
        const nuevos = rev.fragmentos.filter((f) => f.activo && f.accion === "alias" && f.reemplazo.trim());
        setAlias((a) => ({ ...a, ...Object.fromEntries(nuevos.map((f) => [f.texto, f.reemplazo])) }));
      }
      if (!local) {
        setElegido(id); // el chat queda atado a esta IA
        const anotar = (d: Deduccion[]) => setSabidas((s) => sumar(s, d, enLaNube.length + 1));
        const conocido = modo === "original" ? rev.analisis.deducciones : rev.despues;
        // Si se envio antes de que terminara el espejo, se revisa ahora para no perder la cuenta.
        if (conocido) anotar(conocido);
        else api.espejo(enviado, enviados).then((r) => anotar(r.deducciones), () => {});
      }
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

  /** Arma el resumen aqui mismo. No envia nada: lo deja escrito en un chat nuevo para revisarlo. */
  async function aislar() {
    const n = ++edicion.current;
    setRevisando(false);
    setError(null);
    setOcupado("Separando lo médico en este computador…");
    try {
      const textos = [...enviados, ...(rev ? [protegido] : [])];
      const r = await api.resumen(textos, [...pistas.flatMap((p) => p.palabras), ...Object.values(alias)]);
      if (n === edicion.current) onAislar({ texto: r.texto, proveedor: id });
    } catch (e) {
      if (n === edicion.current) setError((e as Error).message);
    } finally {
      if (n === edicion.current) setOcupado(null);
    }
  }

  return (
    <div hidden={!visible} className="h-full overflow-y-auto">
      <div className={`mx-auto flex min-h-full max-w-4xl flex-col px-4 py-6 sm:px-8 ${vacio ? "justify-center" : ""}`}>
        {vacio && (
          <header className="grid grid-cols-[1fr_auto] items-end gap-x-4 sm:gap-x-8">
            <h1 className="col-span-2 self-end text-4xl font-bold leading-[1.05] text-poleron lg:col-span-1 lg:text-5xl xl:text-6xl">{inicio ? "Hilo limpio, solo con lo médico" : "Borrar tu nombre no te hace anónimo"}</h1>
            <div className="min-h-36 self-start py-4 sm:text-lg lg:min-h-32">
              {dicho && !ocupado ? <p key={dicho} className={GLOBO}>{dicho}</p>
                : <p className="text-suave">{ocupado ?? (inicio ? INTRO_LIMPIO : INTRO)}</p>}
            </div>
            {visible && <Mascota gesto={gesto} motivo={dicho ?? ""} className="w-32 sm:w-40 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-60 xl:w-72" />}
          </header>
        )}

        {turnos.map((t, i) => (
          <article key={i} className="mb-6 space-y-3">
            <div className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-poleron px-4 py-3 text-white">{t.enviado}</div>
            <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-linea bg-white px-5 py-4">
              <p className="text-sm font-medium text-suave">{t.quien}</p>
              <p className="mt-1 whitespace-pre-wrap break-words">
                {t.respuesta}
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

        {enLaNube.length > 0 && (
          <Termometro pistas={pistas} salieron={sabidas.length} nombre={proveedor?.nombre ?? "la IA"} ocupado={ocupado !== null} onAislar={() => void aislar()} />
        )}

        {/* En un chat empezado, el gato se para sobre la tarjeta activa y la lee. */}
        {!vacio && (
          <div className={`flex items-end justify-end gap-3 pr-4 ${rev ? "" : "mt-auto"}`}>
            {dicho ? <p key={dicho} className={`mb-10 ${GLOBO}`}>{dicho}</p>
              : !rev && ocupado && <p className="mb-10 rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-suave">{ocupado}</p>}
            {visible && <Mascota gesto={gesto} motivo={dicho ?? ""} className="w-28 sm:w-36" />}
          </div>
        )}

        {rev && (
          <Revision texto={rev.texto} fragmentos={rev.fragmentos} antes={rev.analisis.deducciones} despues={rev.despues}
            motor={rev.analisis.motor} detalleMotor={rev.analisis.detalle_motor} protegido={protegido} proveedor={proveedor}
            puedeEnviar={Boolean(estado?.simulado || proveedor?.conectado)} localDisponible={Boolean(estado?.local.disponible)}
            ocupado={ocupado !== null} revisando={revisando} onFragmento={cambiarFragmento}
            onRevisar={() => void revisarProtegido(protegido, ++edicion.current)} onConectar={() => onConectar(id)}
            onCopiado={() => { if (turnos.length === 0) onTitulo(protegido); }}
            onEnviar={(m) => void enviar(m)} onVolver={() => { edicion.current++; setRevisando(false); setRev(null); }} />
        )}

        {error && <p role="alert" className="my-4 rounded-xl bg-alerta-claro px-4 py-3 text-alerta">{error}</p>}
        <p role="status" className={rev && ocupado ? "sticky bottom-4 mx-auto mt-4 w-fit rounded-full bg-luz px-5 py-2.5 font-medium text-visor" : "sr-only"}>{ocupado ?? dicho}</p>

        {!rev && (
          <form onSubmit={(e) => { e.preventDefault(); void analizar(); }} className="rounded-3xl border-2 border-linea bg-white p-4 focus-within:border-accion">
            <label htmlFor={campo} className="sr-only">Tu consulta</label>
            <textarea id={campo} rows={vacio ? 5 : 3} maxLength={8000} value={borrador} disabled={ocupado !== null}
              placeholder={inicio && !inicio.texto && vacio ? "No encontramos nada médico para rescatar. Escribe aquí solo tu duda de salud" : "Pega tu examen o escribe tu duda"} onChange={(e) => { setBorrador(e.target.value); setError(null); }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void analizar(); } }}
              className="w-full resize-y rounded-lg px-2 py-1.5 placeholder:text-suave focus-visible:shadow-none focus-visible:outline-none" />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              {enLaNube.length > 0 ? (
                <p className="px-2 text-sm text-suave">Este chat conversa con {proveedor?.nombre}. Para usar otra IA, abre uno nuevo.</p>
              ) : (
                <div role="group" aria-label="IA de destino" className={`flex gap-1 rounded-xl bg-fondo p-1 ${estado ? "" : "invisible"}`}>
                  {estado?.proveedores.map((p) => (
                    <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => setElegido(p.id)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${p.id === id ? "bg-white shadow-sm" : "text-suave"}`}>{p.nombre}</button>
                  ))}
                </div>
              )}
              <button disabled={ocupado !== null || !borrador.trim()} className="rounded-xl bg-accion px-5 py-2.5 font-semibold text-white hover:bg-poleron">
                Revisar mensaje
              </button>
            </div>
          </form>
        )}

        {vacio && !inicio && perfiles.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-suave">Probar con un caso ficticio:</span>
            {perfiles.map((p) => (
              <button key={p.nombre} title={p.fuente} disabled={ocupado !== null} onClick={() => setBorrador(p.mensaje)}
                className="rounded-full border border-linea bg-white px-3 py-1.5 font-medium hover:border-accion">{p.nombre}</button>
            ))}
          </div>
        )}
        <div ref={fondo} className="scroll-m-6" />
      </div>
    </div>
  );
}
