"use client";

import { useCallback, useEffect, useState } from "react";
import { api, type Estado, type Perfil, type ProveedorId } from "@/lib/api";
import { Conexion } from "./Conexion";
import { Conversacion, type Inicio } from "./Conversacion";

type Chat = { id: number; titulo: string | null; inicio?: Inicio; usado?: boolean };

function Punto({ activo }: { activo: boolean }) {
  return <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${activo ? "bg-luz" : "border-2 border-niebla/60"}`} />;
}

function Marca() {
  return (
    <p className="flex items-center gap-2.5 font-titulo text-xl font-bold text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/gato-cara.webp" alt="" width={44} height={44} className="size-11 rounded-full bg-niebla" />
      Chat Seguro
    </p>
  );
}

export default function Pagina() {
  const [chats, setChats] = useState<Chat[]>([{ id: 1, titulo: null }]);
  const [activo, setActivo] = useState(1);
  const [estado, setEstado] = useState<Estado | null>(null);
  const [caido, setCaido] = useState(false);
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [conexion, setConexion] = useState<ProveedorId | null>(null);
  const [menu, setMenu] = useState(false);

  const actualizar = useCallback(async () => {
    try {
      setEstado(await api.estado());
      setCaido(false);
    } catch {
      setEstado(null);
      setCaido(true);
    }
  }, []);

  useEffect(() => {
    void actualizar();
    const reloj = setInterval(() => void actualizar(), 10_000);
    return () => clearInterval(reloj);
  }, [actualizar]);

  const listo = estado !== null;
  useEffect(() => {
    if (listo) api.perfiles().then(setPerfiles, () => setPerfiles([]));
  }, [listo]);

  function agregar(inicio?: Inicio) {
    const id = Math.max(...chats.map((c) => c.id)) + 1;
    setChats([{ id, titulo: null, inicio }, ...chats]);
    setActivo(id);
  }

  function nuevo() {
    setMenu(false);
    const libre = chats.find((c) => c.titulo === null && !c.inicio && !c.usado);
    if (libre) setActivo(libre.id);
    else agregar();
  }

  function borrar(id: number) {
    const quedan = chats.filter((c) => c.id !== id);
    const lista = quedan.length ? quedan : [{ id: id + 1, titulo: null }];
    setChats(lista);
    if (id === activo) setActivo(lista[0].id);
  }

  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <div className="flex items-center justify-between bg-poleron px-4 py-2.5 text-white md:hidden">
        <Marca />
        <button aria-expanded={menu} onClick={() => setMenu(!menu)} className="rounded-lg bg-poleron-claro px-3 py-1.5 text-sm font-medium">{menu ? "Cerrar" : "Mis chats"}</button>
      </div>

      <aside className={`${menu ? "flex" : "hidden"} min-h-0 flex-1 flex-col gap-4 bg-poleron p-4 text-niebla md:flex md:w-72 md:flex-none`}>
        <div className="hidden md:block"><Marca /></div>
        <button onClick={nuevo} className="rounded-xl bg-luz px-4 py-2.5 font-semibold text-visor hover:bg-white">Nuevo chat</button>

        <nav aria-label="Chats" className="min-h-0 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {chats.map((c) => (
              <li key={c.id} className={`group flex items-center rounded-lg ${c.id === activo ? "bg-poleron-claro text-white" : "hover:bg-poleron-claro/60"}`}>
                <button aria-current={c.id === activo} onClick={() => { setActivo(c.id); setMenu(false); }} className="min-w-0 flex-1 truncate px-3 py-2.5 text-left text-base">
                  {c.titulo ?? (c.inicio ? "Hilo limpio sin enviar" : "Chat sin enviar")}
                </button>
                {(c.titulo !== null || c.inicio || c.usado) && (
                  <button onClick={() => borrar(c.id)} aria-label={`Borrar chat: ${c.titulo?.slice(0, 40) ?? "hilo limpio"}`} className="px-3 py-2.5 text-sm underline md:opacity-0 md:focus:opacity-100 md:group-hover:opacity-100">Borrar</button>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3 border-t border-poleron-claro pt-4 text-sm">
          {caido && <p role="alert" className="rounded-lg bg-alerta-claro px-3 py-2 text-alerta">El backend no responde. Enciéndelo en el puerto 8000.</p>}
          {estado && (
            <>
              <ul className="space-y-1.5 px-1">
                {estado.proveedores.map((p) => (
                  <li key={p.id} className="flex items-center gap-2"><Punto activo={p.conectado} />{p.nombre}: {p.conectado ? "conectado" : "sin conectar"}</li>
                ))}
                <li className="flex items-start gap-2"><span className="flex pt-1.5"><Punto activo={estado.local.disponible} /></span><span>Modelo local: {estado.local.disponible ? estado.local.modelo : estado.local.detalle}</span></li>
              </ul>
              {estado.simulado && <p className="rounded-lg bg-marcador px-3 py-2 text-ocre">Modo simulado: las respuestas no vienen de una IA real.</p>}
            </>
          )}
          <button onClick={() => setConexion(estado?.proveedores.find((p) => !p.conectado)?.id ?? "claude")}
            className="w-full rounded-xl border border-niebla/50 px-4 py-2.5 text-base font-semibold text-white hover:bg-poleron-claro">Conectar una IA</button>
          <p className="px-1">Tus chats no se guardan. Al cerrar esta página desaparecen.</p>
        </div>
      </aside>

      <main className={`${menu ? "hidden md:block" : ""} min-h-0 min-w-0 flex-1`}>
        {chats.map((c) => (
          <Conversacion key={c.id} visible={c.id === activo} inicio={c.inicio} onAislar={agregar} estado={estado} perfiles={perfiles} onConectar={setConexion}
            onUso={(usado) => setChats((l) => (l.some((x) => x.id === c.id && Boolean(x.usado) !== usado) ? l.map((x) => (x.id === c.id ? { ...x, usado } : x)) : l))}
            onTitulo={(titulo) => setChats((l) => l.map((x) => (x.id === c.id ? { ...x, titulo } : x)))} />
        ))}
      </main>

      <Conexion abierto={conexion} estado={estado} onElegir={setConexion} onCambio={actualizar} onCerrar={() => setConexion(null)} />
    </div>
  );
}
