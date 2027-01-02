// Datos de la web: leo los JSON de data/ y relleno las cifras del texto.
// Así la página no calcula nada: muestra las cifras que ya vienen calculadas y comprobadas en los JSON.

const archivosPedidos = {};  // Guardo cada petición para no pedir dos veces el mismo archivo

// Versión de la publicación: la leo del enlace a este mismo archivo en index.html (por ejemplo, datos.js?v=5), así solo se cambia allí.
// La añado a los JSON para que el navegador no use copias viejas después de publicar un cambio
const VERSION = new URL(document.currentScript.src).searchParams.get("v");


// Devuelvo el contenido de data/NOMBRE.json (o de otra carpeta, como img/imagenes.json).
// Es asíncrono: el archivo tarda un momento en llegar
function cargar(nombre, carpeta = "data") {
  const ruta = `${carpeta}/${nombre}.json`;
  if (!archivosPedidos[ruta]) {
    archivosPedidos[ruta] = fetch(`${ruta}${VERSION ? `?v=${VERSION}` : ""}`).then((respuesta) => {
      if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta} (${respuesta.status})`);
      return respuesta.json();
    });
  }
  return archivosPedidos[ruta];
}


// Los siglos vienen como número en los JSON (17); en pantalla van en romanos (XVII)
const ROMANOS = { 15: "XV", 16: "XVI", 17: "XVII", 18: "XVIII", 19: "XIX" };


// Busco una obra por su id en pintoras.json y devuelvo la obra y su pintora
function buscarObra(pintoras, id) {
  for (const pintora of pintoras) {
    const obra = pintora.obras.find((o) => o.id === id);
    if (obra) return { pintora, obra };
  }
  throw new Error(`No encuentro la obra ${id} en pintoras.json`);
}


// Creo un elemento SVG con sus atributos y lo añado al padre (lo usan las escenas 4 y 6)
const SVG_NS = "http://www.w3.org/2000/svg";
function crearSvg(tipo, atributos, padre) {
  const elemento = document.createElementNS(SVG_NS, tipo);
  for (const [nombre, valor] of Object.entries(atributos)) elemento.setAttribute(nombre, valor);
  padre.append(elemento);
  return elemento;
}


// Cómo escribo cada valor de familia_relacion (escenas 6 y 8). Son todas mujeres, así que el cónyuge es el marido.
// otro_ascendiente reúne a una tía y a un abuelo (revisión manual): pongo "otro familiar"
const RELACIONES = { padre: "padre", madre: "madre", hermano: "hermano", hermana: "hermana",
  conyuge: "marido", otro_ascendiente: "otro familiar" };
const enLista = new Intl.ListFormat("es", { type: "conjunction" });  // ["padre", "marido"] -> "padre y marido"


// Creo un elemento HTML con su clase y su contenido (lo usan las escenas 6, 7 y 8)
function crearHtml(tipo, clase, ...contenido) {
  const elemento = document.createElement(tipo);
  if (clase) elemento.className = clase;
  elemento.append(...contenido);
  return elemento;
}


// Formato español con punto de miles: 2002 -> "2.002"
function formatoNumero(numero) {
  return String(numero).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}


// Cada elemento con data-cifra="autores" recibe ese total de resumen.json.
// En el HTML ya está escrita la cifra, por si los datos no cargan (por ejemplo, al abrir la página sin servidor)
cargar("resumen")
  .then((resumen) => {
    document.querySelectorAll("[data-cifra]").forEach((elemento) => {
      const valor = resumen.totales[elemento.dataset.cifra];
      if (valor === undefined) console.warn(`resumen.json no tiene el total "${elemento.dataset.cifra}"`);
      else elemento.textContent = formatoNumero(valor);
    });
  })
  .catch((error) => console.error(error));
