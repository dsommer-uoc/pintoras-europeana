// Escena 5: un punto por autor (2.002) en una cuadrícula de 77 x 26 y tres vistas con los botones.
// Datos de data/autores.json; cifras de los textos, de data/resumen.json.

const COLUMNAS = 77, FILAS = 26;      // 77 x 26 = 2.002 celdas, una por autor
const X0 = 76, Y0 = 302;              // Centro de la primera celda
const PASO_X = 14.8, PASO_Y = 14.2;   // Distancia entre celdas
const SEMILLA = 1000;                 // Reparto al azar, pero siempre el mismo (semilla fija)

// Textos de cada vista: título, texto y pie. Las cifras salen de resumen.json
const VISTAS = {
  todos: (t) => ({
    titulo: `${formatoNumero(t.autores)} personas pintaron esas obras`,
    texto: "Cada punto es una persona. Todas ocupan el mismo lugar, hayan dejado una sola obra o más de cien.",
    pie: [],
  }),
  desconocidos: (t) => ({
    titulo: `De ${formatoNumero(t.desconocidos)} no se sabe si eran hombres o mujeres`,
    texto: "En las fuentes consultadas no figura el género biológico de estas personas. Adivinarlo por el nombre no habría sido fiable.",
    pie: [`De estas personas sin género biológico registrado, ${formatoNumero(t.maestros_anonimos)} son maestros anónimos. Nadie sabe quiénes fueron.`],
  }),
  pintoras: (t) => ({
    titulo: `Y estas son las ${formatoNumero(t.pintoras)} pintoras`,
    texto: `Cuesta encontrarlas entre ${formatoNumero(t.pintores)} pintores.`,
    pie: [puntoAmarillo(), "Cada punto amarillo es una pintora."],
  }),
};


// Punto amarillo del pie, del mismo tamaño que el de las pintoras (13 px). Es decorativo: lo oculto a los lectores de pantalla
function puntoAmarillo() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "13");
  svg.setAttribute("height", "13");
  svg.setAttribute("aria-hidden", "true");
  const circulo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  for (const [nombre, valor] of Object.entries({ cx: 6.5, cy: 6.5, r: 6.5, fill: "#FFC93C" })) circulo.setAttribute(nombre, valor);
  svg.append(circulo);
  return svg;
}


// Generador de números al azar con semilla (mulberry32): con la misma semilla da siempre la misma secuencia
function generadorConSemilla(semilla) {
  return () => {
    semilla = (semilla + 0x6D2B79F5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}


// Mezclo una lista al azar (algoritmo de Fisher-Yates), con el generador anterior
function mezclar(lista, azar) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}


Promise.all([cargar("resumen"), cargar("autores")])
  .then(([{ totales }, { autores }]) => {
    const svg = document.querySelector("#puntos-autores");

    // Cada autor ocupa una celda distinta, en un orden mezclado al azar con la semilla
    const celdas = mezclar([...Array(COLUMNAS * FILAS).keys()], generadorConSemilla(SEMILLA));
    const trazos = { male: "", desconocido: "", female: "" };
    autores.forEach((autor, i) => {
      const celda = celdas[i];
      const x = X0 + (celda % COLUMNAS) * PASO_X, y = Y0 + Math.floor(celda / COLUMNAS) * PASO_Y;
      trazos[autor.genero] += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;  // Un trozo de largo 0: con la punta redonda, es un punto
    });

    // Tres trazos, uno por grupo; las pintoras al final, para que queden encima
    [["male", "puntos-pintores"], ["desconocido", "puntos-desconocidos"], ["female", "puntos-pintoras"]].forEach(([genero, clase]) => {
      const trazo = document.createElementNS("http://www.w3.org/2000/svg", "path");
      trazo.setAttribute("d", trazos[genero]);
      trazo.setAttribute("class", clase);
      svg.append(trazo);
    });

    // Compruebo que los puntos coinciden con los totales de resumen.json
    const cuenta = (genero) => autores.filter((a) => a.genero === genero).length;
    if (cuenta("male") !== totales.pintores || cuenta("desconocido") !== totales.desconocidos || cuenta("female") !== totales.pintoras) {
      console.warn("Los puntos de la escena 5 no coinciden con los totales de resumen.json");
    }
    svg.setAttribute("aria-label", `${formatoNumero(totales.autores)} puntos, uno por autor: ${formatoNumero(totales.pintores)} pintores, `
      + `${formatoNumero(totales.desconocidos)} de los que no se sabe si eran hombres o mujeres y ${formatoNumero(totales.pintoras)} pintoras.`);

    // Botones: cada uno muestra su vista (qué grupo destaca está en el CSS) y cambia el título, el texto y el pie.
    // Cada persona conserva su lugar en las tres vistas: los puntos no se mueven
    const botones = document.querySelectorAll("#escena-5 .boton-vista");  // Solo los de esta escena: la 7 usa la misma clase
    botones.forEach((boton) => boton.addEventListener("click", () => {
      const vista = boton.dataset.vista;
      svg.dataset.vista = vista;
      botones.forEach((b) => b.setAttribute("aria-pressed", String(b === boton)));
      const { titulo, texto, pie } = VISTAS[vista](totales);
      document.querySelector("#titulo-5").textContent = titulo;
      document.querySelector("#texto-autores").textContent = texto;
      document.querySelector("#pie-autores").replaceChildren(...pie);
    }));
  })
  .catch((error) => console.error(error));
