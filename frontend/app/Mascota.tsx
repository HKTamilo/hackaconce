"use client";

import { useEffect, useRef, useState } from "react";
import type { Gesto } from "@/lib/gato";

/** Decorativa. Si el equipo no puede mostrar 3D, o la persona pidio menos movimiento, queda la imagen fija. */
export function Mascota({ gesto, motivo = "", className = "" }: { gesto: Gesto; motivo?: string; className?: string }) {
  const casa = useRef<HTMLDivElement>(null);
  const [viva, setViva] = useState(false);

  useEffect(() => {
    const nodo = casa.current;
    if (!nodo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let vigente = true;
    let soltar = () => {};
    import("@/lib/gato")
      .then((m) => m.traerGato())
      .then((gato) => {
        if (!vigente) return;
        gato.montar(nodo);
        soltar = () => gato.desmontar(nodo);
        setViva(true);
      })
      .catch(() => {}); // sin 3D: se queda la imagen
    return () => {
      vigente = false;
      soltar();
    };
  }, []);

  useEffect(() => {
    if (viva) void import("@/lib/gato").then((m) => m.traerGato()).then((gato) => gato.sentir(gesto));
  }, [viva, gesto, motivo]); // un motivo nuevo repite la reaccion

  return (
    <div ref={casa} aria-hidden className={`relative aspect-[7/8] shrink-0 select-none ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/gato.webp" alt="" className={`absolute inset-0 size-full ${viva ? "invisible" : ""}`} />
    </div>
  );
}
