"use client";

import { useEffect, useRef, useState } from "react";
import { api, type Estado, type ProveedorId } from "@/lib/api";

const GUIA: Record<ProveedorId, { claves: string; sitio: string; chat: string; aviso: string }> = {
  claude: {
    claves: "https://platform.claude.com/settings/keys",
    sitio: "platform.claude.com",
    chat: "https://claude.ai/new",
    aviso: "La suscripción a Claude no incluye la API: usa créditos aparte.",
  },
  gemini: {
    claves: "https://aistudio.google.com/apikey",
    sitio: "aistudio.google.com",
    chat: "https://gemini.google.com/app",
    aviso: "Ojo: en el plan gratuito, Google puede usar lo que envíes para mejorar sus productos y personas pueden leerlo. Google pide no enviar ahí datos sensibles. Para salud, usa una cuenta con facturación.",
  },
  gpt: {
    claves: "https://platform.openai.com/api-keys",
    sitio: "platform.openai.com",
    chat: "https://chatgpt.com/",
    aviso: "ChatGPT Plus no incluye la API: necesitas saldo en la plataforma de OpenAI.",
  },
};

type Props = {
  abierto: ProveedorId | null;
  estado: Estado | null;
  onElegir: (p: ProveedorId) => void;
  onCambio: () => Promise<void>;
  onCerrar: () => void;
};

export function Conexion({ abierto, estado, onElegir, onCambio, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [clave, setClave] = useState("");
  const [probando, setProbando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (abierto && !ref.current?.open) ref.current?.showModal();
    if (!abierto) ref.current?.close();
    setClave("");
    setError(null);
  }, [abierto]);

  const actual = estado?.proveedores.find((p) => p.id === abierto);
  const guia = abierto && GUIA[abierto];

  async function hacer(accion: () => Promise<void>) {
    setProbando(true);
    setError(null);
    try {
      await accion();
      setClave("");
      await onCambio();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProbando(false);
    }
  }

  return (
    <dialog ref={ref} onClose={onCerrar} aria-labelledby="titulo-conexion"
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-2xl bg-white p-0 text-tinta">
      <div className="flex items-start justify-between gap-4 px-6 pt-6">
        <h2 id="titulo-conexion" className="text-2xl font-bold">Conectar una IA</h2>
        <button onClick={onCerrar} className="rounded-lg px-2 py-1 text-sm font-medium underline">Cerrar</button>
      </div>

      <div className="mx-6 mt-4 grid grid-cols-3 gap-1 rounded-xl bg-fondo p-1">
        {estado?.proveedores.map((p) => (
          <button key={p.id} aria-pressed={p.id === abierto} disabled={probando} onClick={() => onElegir(p.id)}
            className={`rounded-lg px-2 py-2 font-medium ${p.id === abierto ? "bg-white shadow-sm" : "text-suave"}`}>
            {p.nombre}
            <span className={`block text-xs font-normal ${p.conectado ? "text-accion" : "text-suave"}`}>{p.conectado ? "Conectado" : "Sin conectar"}</span>
          </button>
        ))}
      </div>

      {!estado && <p className="px-6 py-8">El servidor local no responde. Enciende el backend y vuelve a intentarlo.</p>}

      {actual && guia && (
        <div className="space-y-4 px-6 pb-6 pt-5">
          {actual.conectado ? (
            <div className="flex items-center justify-between gap-4 rounded-xl bg-luz-clara px-4 py-3 text-oculto">
              <p><strong>{actual.nombre} está conectado.</strong><span className="block text-sm">Modelo: {actual.modelo}</span></p>
              <button disabled={probando} onClick={() => void hacer(() => api.desconectar(actual.id))} className="text-sm font-medium underline">Desconectar</button>
            </div>
          ) : (
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void hacer(() => api.conectar(actual.id, clave.trim())); }}>
              <ol className="list-decimal space-y-1.5 pl-5">
                <li>Entra a <a href={guia.claves} target="_blank" rel="noreferrer" className="font-medium text-accion underline">{guia.sitio}</a> con tu cuenta de {actual.empresa}.</li>
                <li>Crea una clave de API y cópiala.</li>
                <li>Pégala aquí. Probaremos que funcione sin enviar ningún mensaje tuyo.</li>
              </ol>
              <label className="block">
                <span className="text-sm font-medium">Clave de API de {actual.empresa}</span>
                <input type="password" autoComplete="off" spellCheck={false} required minLength={10} maxLength={400} value={clave} onChange={(e) => setClave(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-linea px-3 py-2.5 font-mono" />
              </label>
              <button disabled={probando || clave.trim().length < 10} className="w-full rounded-xl bg-accion px-4 py-3 font-semibold text-white hover:bg-poleron">
                {probando ? "Probando la clave…" : `Conectar ${actual.nombre}`}
              </button>
              <p className="text-sm text-suave">La clave queda en la memoria de este computador y se borra al cerrar el backend.</p>
            </form>
          )}
          {error && <p role="alert" className="rounded-xl bg-alerta-claro px-4 py-3 text-alerta">{error}</p>}
          <p className="rounded-xl bg-marcador-claro px-4 py-3 text-sm text-ocre">{guia.aviso}</p>
          <p className="border-t border-linea pt-4 text-sm">
            <strong>¿No tienes clave?</strong> Revisa tu mensaje aquí, usa «Copiar texto protegido» y pégalo en{" "}
            <a href={guia.chat} target="_blank" rel="noreferrer" className="font-medium text-accion underline">{actual.nombre}</a>.
          </p>
        </div>
      )}
    </dialog>
  );
}
