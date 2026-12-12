export type Gesto = "feliz" | "leyendo" | "alerta" | "preocupado" | "contento" | "triste";

export const ANCHO = 512;
export const ALTO = 310;

const CELESTE = "#5ff0ff";
const AMBAR = "#ffc83d";
const COLOR: Record<Gesto, string> = {
  feliz: CELESTE, leyendo: CELESTE, contento: CELESTE, triste: "#7fa8ff", alerta: AMBAR, preocupado: AMBAR,
};
const OJO = 128; // distancia de cada ojo al centro

/** Dibuja lo que muestra la pantalla del casco. `t` en segundos; `abiertos` va de 0 (ojos cerrados) a 1. */
export function dibujarCara(c: CanvasRenderingContext2D, gesto: Gesto, t: number, abiertos: number) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.shadowBlur = 0;
  c.fillStyle = "#000";
  c.fillRect(0, 0, ANCHO, ALTO);
  c.translate(ANCHO / 2 + 10, ALTO / 2);
  c.strokeStyle = c.fillStyle = c.shadowColor = COLOR[gesto];
  c.shadowBlur = 16;
  c.lineCap = c.lineJoin = "round";
  c.lineWidth = 19;

  const trazo = (dibujo: () => void) => {
    c.beginPath();
    dibujo();
    c.stroke();
  };
  const ojos = (dibujo: (lado: number) => void) => {
    for (const lado of [-1, 1]) {
      c.save();
      c.translate(lado * OJO, 4);
      c.scale(1, Math.max(abiertos, 0.08));
      dibujo(lado);
      c.restore();
    }
  };
  const bigotes = () => {
    c.lineWidth = 8;
    for (const lado of [-1, 1]) for (const i of [0, 1, 2]) {
      trazo(() => { c.moveTo(lado * (148 + i * 17), 62); c.lineTo(lado * (143 + i * 17), 80); });
    }
    c.lineWidth = 19;
  };
  const bocaGato = () => {
    c.lineWidth = 15;
    trazo(() => c.arc(-18, 66, 18, Math.PI, 0, true));
    trazo(() => c.arc(18, 66, 18, Math.PI, 0, true));
  };

  switch (gesto) {
    case "feliz":
      ojos(() => trazo(() => c.arc(0, 22, 46, Math.PI * 1.06, Math.PI * 1.94)));
      bocaGato();
      bigotes();
      break;
    case "contento":
      ojos(() => {
        c.lineWidth = 22;
        trazo(() => { c.moveTo(-44, 26); c.quadraticCurveTo(0, -66, 44, 26); });
      });
      c.beginPath(); // boca abierta
      c.moveTo(-42, 48);
      c.lineTo(42, 48);
      c.bezierCurveTo(40, 112, -40, 112, -42, 48);
      c.fill();
      bigotes();
      break;
    case "leyendo": {
      const x = Math.sin(t * 2.4) * 22; // los ojos recorren el renglon
      ojos(() => { c.beginPath(); c.roundRect(x - 19, -36, 38, 72, 19); c.fill(); });
      trazo(() => { c.moveTo(-20, 76); c.lineTo(20, 76); });
      break;
    }
    case "alerta": {
      const r = 46 + Math.sin(t * 9) * 3;
      ojos(() => {
        trazo(() => c.arc(0, 0, r, 0, Math.PI * 2));
        c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fill();
      });
      c.lineWidth = 15;
      trazo(() => c.ellipse(0, 78, 17, 22, 0, 0, Math.PI * 2));
      break;
    }
    case "preocupado": {
      ojos((lado) => {
        c.beginPath(); c.ellipse(0, 12, 21, 29, 0, 0, Math.PI * 2); c.fill();
        c.lineWidth = 14;
        trazo(() => { c.moveTo(lado * -34, -54); c.lineTo(lado * 30, -32); }); // cejas hacia arriba al centro
      });
      c.lineWidth = 14;
      trazo(() => { c.moveTo(-48, 80); c.bezierCurveTo(-30, 58, -18, 58, 0, 80); c.bezierCurveTo(18, 100, 30, 100, 48, 80); });
      const caida = (t * 0.7) % 1.5; // gota de sudor
      if (caida < 1) {
        const y = -70 + caida * 90;
        c.globalAlpha = 1 - caida * 0.6;
        c.fillStyle = c.shadowColor = CELESTE;
        c.beginPath(); c.moveTo(196, y - 24); c.quadraticCurveTo(216, y + 6, 196, y + 10); c.quadraticCurveTo(176, y + 6, 196, y - 24); c.fill();
        c.globalAlpha = 1;
      }
      break;
    }
    case "triste":
      ojos((lado) => {
        trazo(() => c.arc(0, -22, 42, Math.PI * 0.12, Math.PI * 0.88));
        c.lineWidth = 12;
        trazo(() => { c.moveTo(lado * -30, -58); c.lineTo(lado * 34, -40); });
      });
      c.lineWidth = 15;
      trazo(() => c.arc(0, 104, 34, Math.PI * 1.18, Math.PI * 1.82));
      break;
  }
}
