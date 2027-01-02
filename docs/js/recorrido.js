// Recorrido horizontal: diez escenas en fila y una sola visible cada vez.
// Elijo hacer la navegación sin librerías, porque solo hay que mover la fila de escenas.

const ANCHO = 1280;       // Medidas del diseño: la escena mide 1280 x 800
const ALTO = 800;
const PAUSA_RUEDA = 250;  // Milisegundos sin eventos de rueda para dar un gesto por terminado

const escenario = document.querySelector("#escenario");
const pista = document.querySelector("#pista");
const escenas = [...document.querySelectorAll(".escena")];
const botonAnterior = document.querySelector("#anterior");
const botonSiguiente = document.querySelector("#siguiente");
const marcas = document.querySelector("#marcas");
const contador = document.querySelector("#contador");
const anuncio = document.querySelector("#anuncio");
const avisoAncho = document.querySelector("#aviso-ancho");
const anchoActual = document.querySelector("#ancho-actual");
const fondoVentana = document.querySelector("#fondo-ventana");
const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

let actual = 0;            // Escena visible, de 0 a 9
let avisoCerrado = false;  // Si la persona cerró el aviso de ventana estrecha, no vuelvo a mostrarlo
let fondoActual = "";      // Fondo exterior que se ve ahora fuera de la escena
let escenaAvisada = -1;    // Última escena a la que avisé de que se ve


// Nombre corto de la escena para el indicador (atributo data-nombre de cada sección)
function tituloDe(indice) {
  return escenas[indice].dataset.nombre;
}


// Creo una marca por escena en el indicador. Cada una es un botón que salta a su escena
escenas.forEach((escena, i) => {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "marca";
  boton.setAttribute("aria-label", `Escena ${i + 1}: ${tituloDe(i)}`);
  boton.addEventListener("click", () => irA(i));
  marcas.append(boton);
});


// Fondo de fuera de la escena: leo el --fondo-exterior de la escena actual (lo define su CSS) y lo pongo en una capa
// nueva, encima de las anteriores. Con animación, la capa aparece en 0,6 s, lo mismo que tarda en deslizarse la escena,
// así el cambio es gradual. Cuando termina de aparecer, quito las capas de debajo
function ponerFondo(animar) {
  const fondo = getComputedStyle(escenas[actual]).getPropertyValue("--fondo-exterior").trim();
  if (fondo === fondoActual) return;
  fondoActual = fondo;

  const capa = document.createElement("div");
  capa.className = "capa-fondo";
  capa.style.background = fondo;
  fondoVentana.append(capa);

  const quitarLasDeDebajo = () => {
    if (!capa.isConnected) return;  // Si mientras tanto llegó otra capa más nueva, ya me quitó a mí
    while (fondoVentana.firstElementChild !== capa) fondoVentana.firstElementChild.remove();
  };
  if (animar && !movimientoReducido.matches) {
    capa.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: "ease-in-out" })
      .finished.then(quitarLasDeDebajo, () => {});
  } else {
    quitarLasDeDebajo();
  }
}


// Muestro la escena pedida: muevo la pista y actualizo flechas, indicador, fondo y dirección
function irA(indice, anunciar = true) {
  // Me quedo dentro de los límites: ni antes de la primera ni después de la última
  actual = Math.max(0, Math.min(escenas.length - 1, indice));
  pista.style.transform = `translateX(${-actual * ANCHO}px)`;
  // Sin animación en la primera colocación, igual que la pista
  ponerFondo(!pista.classList.contains("sin-transicion"));

  // Las escenas que no se ven quedan inertes: el tabulador no entra en ellas y los lectores de pantalla las saltan
  escenas.forEach((escena, i) => { escena.inert = i !== actual; });

  // Oculto la flecha que no sirve. Si tenía el foco, se lo paso a la otra para no perderlo
  const focoEnAnterior = document.activeElement === botonAnterior;
  const focoEnSiguiente = document.activeElement === botonSiguiente;
  botonAnterior.hidden = actual === 0;
  botonSiguiente.hidden = actual === escenas.length - 1;
  if (focoEnAnterior && botonAnterior.hidden) botonSiguiente.focus();
  if (focoEnSiguiente && botonSiguiente.hidden) botonAnterior.focus();

  // Indicador: marco la escena actual y escribo "3 / 10 · Título"
  [...marcas.children].forEach((marca, i) => {
    if (i === actual) marca.setAttribute("aria-current", "step");
    else marca.removeAttribute("aria-current");
  });
  contador.textContent = `${actual + 1} / ${escenas.length} · ${tituloDe(actual)}`;

  // Guardo la escena en la dirección (#3), así al recargar la página se vuelve a la misma.
  // replaceState no llena el historial del navegador con una entrada por escena
  history.replaceState(null, "", `#${actual + 1}`);

  if (anunciar) anuncio.textContent = `Escena ${actual + 1} de ${escenas.length}: ${tituloDe(actual)}`;

  // Aviso a la escena de que pasa a verse (evento "escena-visible"), por ejemplo para empezar una animación
  if (escenaAvisada !== actual) {
    escenaAvisada = actual;
    escenas[actual].dispatchEvent(new CustomEvent("escena-visible"));
  }
}


// Una escena puede cambiar de fondo sin que cambie la escena (la 6, al elegir una pintora de otro siglo).
// Me avisa con el evento "fondo-cambiado" y, si es la que se ve, vuelvo a leer su fondo
escenas.forEach((escena, i) => escena.addEventListener("fondo-cambiado", () => {
  if (i === actual) ponerFondo(true);
}));


// Flechas de la pantalla
botonAnterior.addEventListener("click", () => irA(actual - 1));
botonSiguiente.addEventListener("click", () => irA(actual + 1));

// Botones dentro de las escenas que llevan a otra escena: data-ir-a="6" lleva a la escena 6
document.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-ir-a]");
  if (boton) irA(Number(boton.dataset.irA) - 1);
});


// Teclado: flechas, Re Pág / Av Pág, Inicio y Fin
const TECLAS = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };

document.addEventListener("keydown", (evento) => {
  // No intercepto las teclas si se está escribiendo en un campo, ni los atajos del navegador (Alt + flecha es "atrás")
  if (evento.target instanceof Element && evento.target.closest("input, select, textarea")) return;
  if (evento.altKey || evento.ctrlKey || evento.metaKey) return;

  if (evento.key in TECLAS) irA(actual + TECLAS[evento.key]);
  else if (evento.key === "Home") irA(0);
  else if (evento.key === "End") irA(escenas.length - 1);
  else return;
  evento.preventDefault();
});


// Rueda del ratón y touchpad: una escena por gesto.
// Un gesto en el touchpad manda decenas de eventos seguidos, y siguen llegando por inercia después de levantar los dedos.
// Por eso el primer evento cambia de escena y los demás se ignoran hasta que pasa PAUSA_RUEDA sin ninguno.
let gestoEnCurso = false;
let finDelGesto;

window.addEventListener("wheel", (evento) => {
  // Ctrl + rueda (o pellizcar en el touchpad) es el zoom del navegador: lo dejo pasar
  if (evento.ctrlKey) return;
  evento.preventDefault();

  // Cada evento reinicia la espera, así el gesto no termina mientras siga llegando la inercia
  clearTimeout(finDelGesto);
  finDelGesto = setTimeout(() => { gestoEnCurso = false; }, PAUSA_RUEDA);
  if (gestoEnCurso) return;

  // Uso el movimiento más grande: vertical con la rueda, horizontal si se desliza de lado en el touchpad
  const delta = Math.abs(evento.deltaX) > Math.abs(evento.deltaY) ? evento.deltaX : evento.deltaY;
  if (Math.abs(delta) < 2) return;  // Ignoro los roces mínimos
  gestoEnCurso = true;
  irA(actual + Math.sign(delta));
}, { passive: false });  // passive: false hace falta para poder usar preventDefault


// Tamaño: escalo el escenario para que quepa en la ventana sin deformarse, y aviso si la ventana es estrecha
function ajustarAlTamano() {
  const escala = Math.min(window.innerWidth / ANCHO, window.innerHeight / ALTO);
  const transformacion = `translate(-50%, -50%) scale(${escala})`;
  escenario.style.transform = transformacion;
  fondoVentana.style.transform = transformacion;  // El fondo de fuera se escala igual, así sus líneas coinciden

  // Lo que sobra de ventana a cada lado, en píxeles de la escena, más 20 de seguridad: hasta ahí llega el fondo de fuera
  const margen = Math.ceil(Math.max(window.innerWidth / escala - ANCHO, window.innerHeight / escala - ALTO) / 2) + 20;
  document.documentElement.style.setProperty("--margen-fondo", `${margen}px`);
  fondoActual = "";  // El fondo depende del margen: lo vuelvo a poner
  ponerFondo(false);

  anchoActual.textContent = window.innerWidth;
  avisoAncho.hidden = window.innerWidth >= ANCHO || avisoCerrado;
}

document.querySelector("#cerrar-aviso").addEventListener("click", () => {
  avisoCerrado = true;
  ajustarAlTamano();
});
window.addEventListener("resize", ajustarAlTamano);


// Al cargar: escena de la dirección (#3) o la primera, colocada sin animación
const desdeDireccion = parseInt(location.hash.slice(1), 10);
pista.classList.add("sin-transicion");
irA(Number.isInteger(desdeDireccion) ? desdeDireccion - 1 : 0, false);
void pista.offsetWidth;  // Obligo al navegador a aplicar la posición antes de volver a activar la animación
pista.classList.remove("sin-transicion");
ajustarAlTamano();
