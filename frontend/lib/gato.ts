import {
  Box3, CanvasTexture, DirectionalLight, Group, type Matrix4, Mesh, type MeshStandardMaterial, NeutralToneMapping,
  PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace, Timer, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { ALTO as ALTO_CARA, ANCHO as ANCHO_CARA, dibujarCara, type Gesto } from "./cara";

export type { Gesto };

const REPOSO = -0.42; // mira hacia el texto, a su derecha de la pantalla
const ALTO = 2.3; // alto visible de la escena: deja aire arriba para el salto
const FOV = 24;
const PUNTA = 0.42; // distancia del centro a la punta de los pies

/**
 * La cara viene pintada en el modelo y no se puede mover. Aqui se tapa y se proyecta de frente la que dibuja cara.ts.
 * El ovalo es el contorno de la pantalla del casco, medido sobre el modelo.
 */
function ponerCara(malla: Mesh, aGato: Matrix4, cara: CanvasTexture) {
  const material = malla.material as MeshStandardMaterial;
  material.onBeforeCompile = (s) => {
    s.uniforms.cara = { value: cara };
    s.uniforms.aGato = { value: aGato };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 aGato;\nvarying vec3 vGato;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGato = (aGato * vec4(position, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D cara;\nvarying vec3 vGato;\nfloat enPantalla;\nvec2 enCara;")
      .replace("#include <map_fragment>", `#include <map_fragment>
        enCara = (vGato.xy - vec2(-0.07, 0.34)) / vec2(0.43, 0.26);
        vec2 q = abs(enCara);
        enPantalla = step(0.3, vGato.z) * (1.0 - smoothstep(0.90, 0.95, pow(pow(q.x, 2.6) + pow(q.y, 2.6), 1.0 / 2.6)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.002, 0.003, 0.012), enPantalla);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += texture2D(cara, enCara * 0.5 + 0.5).rgb * enPantalla;`);
  };
}

/** Una sola escena para toda la pagina: el lienzo se muda de un lugar a otro en vez de crearse de nuevo. */
async function crear() {
  const { scene: gato } = await new GLTFLoader().loadAsync("/gato.glb");
  const render = new WebGLRenderer({ antialias: true, alpha: true });
  render.toneMapping = NeutralToneMapping;
  const lienzo = render.domElement;
  lienzo.className = "absolute inset-0 size-full";

  const escena = new Scene();
  escena.environment = new PMREMGenerator(render).fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.85;
  const luz = new DirectionalLight(0xffffff, 1.1);
  luz.position.set(-2, 3, 4);

  const tela = document.createElement("canvas");
  tela.width = ANCHO_CARA;
  tela.height = ALTO_CARA;
  const pincel = tela.getContext("2d")!;
  const cara = new CanvasTexture(tela);
  cara.colorSpace = SRGBColorSpace;
  gato.updateMatrixWorld(true);
  gato.traverse((o) => {
    if (o instanceof Mesh) ponerCara(o, o.matrixWorld.clone(), cara);
  });

  // Gira sobre los pies y se inclina desde la punta de las zapatillas, para no hundirse en la tarjeta.
  gato.position.y = -new Box3().setFromObject(gato).min.y;
  const cuerpo = new Group();
  cuerpo.add(gato);
  cuerpo.position.z = -PUNTA;
  const pivote = new Group();
  pivote.add(cuerpo);
  pivote.position.z = PUNTA;
  escena.add(luz, pivote);

  const camara = new PerspectiveCamera(FOV, 1, 0.1, 30);
  const centro = new Vector3(0, ALTO / 2 - 0.06, 0);
  camara.position.set(0, centro.y, ALTO / 2 / Math.tan((FOV * Math.PI) / 360) + 0.35);
  camara.lookAt(centro);

  const reloj = new Timer();
  let mirada = REPOSO;
  let gesto: Gesto = "feliz";
  let visto: Gesto = "feliz"; // el que esta dibujado: cambia a mitad de un parpadeo
  let parpadeo = -1; // en los tres: segundos desde que empezo; -1 = detenido
  let salto = -1;
  let vuelta = -1;
  let temblor = -1;
  let altura = 0.24;
  let proximo = 2.5; // cuando toca el siguiente parpadeo
  let cuadro = 0;
  let raton: { x: number; y: number; t: number } | null = null;

  const seguir = (e: PointerEvent) => {
    raton = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const medidas = new ResizeObserver(([e]) => {
    const { width, height } = e.contentRect;
    if (!width || !height) return;
    render.setPixelRatio(Math.min(devicePixelRatio, 2));
    render.setSize(width, height, false);
    camara.aspect = width / height;
    camara.updateProjectionMatrix();
  });

  function pintar(ahora: number) {
    cuadro = requestAnimationFrame(pintar);
    reloj.update(ahora);
    const dt = Math.min(reloj.getDelta(), 0.05);
    const t = reloj.getElapsed();

    let giro = REPOSO;
    let cabeceo = 0;
    if (gesto === "leyendo") {
      giro = -0.15 + Math.sin(t * 2.4) * 0.4;
      cabeceo = 0.16;
    } else if (gesto === "alerta") {
      giro = -0.12;
      cabeceo = 0.05;
    } else if (gesto === "preocupado") {
      giro = -0.15 + Math.sin(t * 2.2) * 0.2; // dice que no, despacio
      cabeceo = 0.06;
    } else if (gesto === "triste") {
      cabeceo = 0.14;
    } else if (raton && performance.now() - raton.t < 4000) {
      const caja = lienzo.getBoundingClientRect();
      giro = Math.max(-0.9, Math.min(0.9, (raton.x - caja.left - caja.width / 2) / 520));
      cabeceo = Math.max(-0.04, Math.min(0.14, (raton.y - caja.top - caja.height / 3) / 2200));
    }
    const suave = 1 - Math.exp(-dt * 5);
    mirada += (giro - mirada) * suave;
    cuerpo.rotation.y = mirada;
    if (vuelta >= 0) {
      vuelta += dt;
      const p = Math.min(vuelta / 0.75, 1);
      cuerpo.rotation.y += (1 - (1 - p) ** 3) * Math.PI * 2;
      if (p === 1) vuelta = -1;
    }
    if (temblor >= 0) {
      temblor += dt;
      if (temblor > 0.7) temblor = -1;
      else cuerpo.rotation.y += Math.sin(temblor * 46) * 0.16 * (1 - temblor / 0.7);
    }
    pivote.rotation.x += (cabeceo - pivote.rotation.x) * suave;

    let estirar = Math.sin(t * 2) * 0.008;
    pivote.position.y = 0;
    if (salto >= 0) {
      salto += dt;
      const p = salto / 0.55;
      if (p >= 1) salto = -1;
      else {
        pivote.position.y = Math.sin(p * Math.PI) * altura;
        estirar = Math.cos(p * Math.PI * 2) * -0.05;
      }
    }
    pivote.scale.set(1 - estirar / 2, 1 + estirar, 1 - estirar / 2);

    if (parpadeo < 0 && t > proximo) parpadeo = 0;
    let abiertos = 1;
    if (parpadeo >= 0) {
      parpadeo += dt;
      abiertos = Math.abs(1 - parpadeo / 0.08);
      if (parpadeo >= 0.08) visto = gesto;
      if (parpadeo >= 0.16) {
        parpadeo = -1;
        abiertos = 1;
        proximo = t + 2.5 + Math.random() * 3;
      }
    }
    dibujarCara(pincel, visto, t, abiertos);
    cara.needsUpdate = true;
    render.render(escena, camara);
  }

  const saltar = (alto = 0.24) => {
    if (salto >= 0) return;
    altura = alto;
    salto = 0;
  };
  lienzo.addEventListener("pointerdown", () => saltar());

  return {
    montar(casa: HTMLElement) {
      casa.append(lienzo);
      medidas.disconnect();
      medidas.observe(casa);
      addEventListener("pointermove", seguir, { passive: true });
      cancelAnimationFrame(cuadro);
      cuadro = requestAnimationFrame(pintar);
    },
    /** Solo se detiene si el lienzo sigue en esa casa: otra pudo haberlo tomado ya. */
    desmontar(casa: HTMLElement) {
      if (lienzo.parentElement !== casa) return;
      cancelAnimationFrame(cuadro);
      medidas.disconnect();
      removeEventListener("pointermove", seguir);
      lienzo.remove();
    },
    /** Cambia de animo y reacciona. Tambien reacciona si llega el mismo animo por un motivo nuevo. */
    sentir(nuevo: Gesto) {
      if (nuevo === "alerta") {
        saltar(0.12);
        temblor = 0;
      } else if (nuevo === "contento" && gesto !== nuevo) {
        saltar();
        vuelta = 0;
      } else if (nuevo === "feliz" && gesto === "leyendo") saltar(); // termino de leer
      if (nuevo !== gesto) parpadeo = 0;
      gesto = nuevo;
    },
  };
}

let gato: ReturnType<typeof crear> | null = null;
export const traerGato = () => (gato ??= crear());
