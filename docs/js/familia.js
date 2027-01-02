// Escena 8: la familia. Dos vistas:
// "Las 26": los 26 cuadros arriba y un círculo por tipo de familiar abajo, unidos por un hilo por cada relación
// (relaciones de data/pintoras.json, revisión manual). "Comparar": dos barras, pintoras con un familiar artista según
// la revisión manual y pintores según Wikidata (data/hipotesis.json), con un cuadro por persona.

// Los 26 cuadros se reparten de 75,3 a 1204,7 px (3,3 px de margen dentro de la línea de 72 a 1208)
const CUADROS_8 = { x0: 75.3, paso: (1136 - 2 * 3.3 - 37) / 25, arriba: 226, ancho: 37, alto: 50, salidaHilo: 280 };
// Un círculo por tipo de familiar, de izquierda a derecha, cada uno en su x.
// El radio: 12 + 9,5 x raíz de la cantidad de pintoras
const FAMILIARES_8 = [
  { clave: "padre", nombre: "Padre", x: 180 }, { clave: "hermano", nombre: "Hermano", x: 420 },
  { clave: "hermana", nombre: "Hermana", x: 640 }, { clave: "conyuge", nombre: "Marido", x: 840 },
  { clave: "otro_ascendiente", nombre: "Otro familiar", x: 1015 }, { clave: "madre", nombre: "Madre", x: 1150 },
];
const CIRCULOS_8 = { y: 580, yNombre: 654 };
const radioDe = (cuantas) => 12 + 9.5 * Math.sqrt(cuantas);

// Vista "Comparar": dos barras de 1136 x 190 px desde x = 72. La parte de color, a escala,
// es una cuadrícula sin lugares vacíos: 2 filas para las pintoras y 12 para los pintores (las columnas salen de los datos:
// 22 / 2 = 11 y 516 / 12 = 43). Entre un cuadro y otro, 2 px de las pintoras y 1,2 px de los pintores
const BARRAS_8 = { x: 72, ancho: 1136, alto: 190 };
const CUADRICULAS_8 = [{ filas: 2, hueco: 2 }, { filas: 12, hueco: 1.2 }];
// El nombre de la elegida va 8 px por encima del borde de abajo de su cuadro, sin salirse de la parte de color de la
// barra (6 px de margen): así tampoco tapa la cantidad del resto
const NOMBRE_CUADRO = { sobreElBorde: 8, margen: 6 };
const DURACION_LLENADO = 900, DURACION_RESTO = 400;

// Textos de la escena. Las cifras de las entradas y de las barras salen de los JSON
const entradaHilos = (si, total) => `De las ${total} pintoras, ${si} tenían un padre, un hermano, un marido u otro familiar con oficio artístico. Por las pocas libertades que tenían las mujeres de la época, es posible que esa haya sido la puerta de entrada para la mayoría.`;
// En la nota, cuántas tienen más de un familiar artista sale de hipotesis.json (varias_relaciones)
const notaHilos = (varias) => `Cada hilo une a una pintora con un familiar artista. En ${varias} casos hay más de uno. De las cuatro que quedan sueltas no consta ninguno o no hay datos.`;
const ENTRADA_COMPARAR = "Entre los pintores también pasaba, aunque bastante menos. Ellas tenían casi todas las otras puertas cerradas.";
// Junto al porcentaje de cada barra: "22 de las 26 pintoras" y "516 de 1.721 pintores"
const CUANTOS_COMPARAR = [(si, total) => `${si} de las ${total} pintoras`, (si, total) => `${formatoNumero(si)} de ${formatoNumero(total)} pintores`];
// La barra de los pintores, en una sola frase para los lectores de pantalla
const fraseBarraPintores = (si, total, pct) => `Barra de los pintores: ${formatoNumero(si)} de ${formatoNumero(total)} tienen un familiar artista, el ${pct} %, y ${formatoNumero(total - si)} no tienen un familiar artista conocido.`;
// Para quienes no tienen hilos: qué dice familia_artista (lectores de pantalla y versión en texto)
const SIN_FAMILIAR = { no_consta: "no consta ningún familiar artista", sin_dato: "no hay datos de su familia" };
// Familia de una pintora, para los lectores de pantalla: "familia artista: padre y marido" o qué dice familia_artista
const familiaDe = (p) => (p.relaciones.length ? `familia artista: ${enLista.format(p.relaciones.map((r) => RELACIONES[r]))}` : SIN_FAMILIAR[p.familia_artista]);


Promise.all([cargar("pintoras"), cargar("imagenes", "img"), cargar("hipotesis")])
  .then(([{ pintoras }, { imagenes }, { h2 }]) => {
    const escena = document.querySelector("#escena-8");
    const svg = document.querySelector("#hilos-8");
    const capaHilos = svg.querySelector("#capa-hilos-8");
    const nombreElegida = document.querySelector("#nombre-elegida");
    const imagenDe = new Map(imagenes.map((i) => [i.pintora, i.archivo]));

    // Cuántas pintoras tienen cada tipo de familiar. Compruebo que coincide con hipotesis.json
    const cuantasDe = Object.fromEntries(FAMILIARES_8.map((f) => [f.clave, pintoras.filter((p) => p.relaciones.includes(f.clave)).length]));
    if (JSON.stringify(cuantasDe) !== JSON.stringify(h2.relaciones_pintoras)) console.warn("Los hilos no coinciden con relaciones_pintoras de hipotesis.json");

    // Círculos (dibujo) y, encima, un botón redondo por familiar para el ratón y el teclado
    const circulos = new Map();
    const botonesFamiliar = FAMILIARES_8.map((f) => {
      const r = radioDe(cuantasDe[f.clave]);
      const grupo = crearSvg("g", { class: "familiar-8" }, svg.querySelector("#capa-circulos-8"));
      crearSvg("circle", { cx: f.x, cy: CIRCULOS_8.y, r: r.toFixed(1) }, grupo);
      crearSvg("text", { x: f.x, y: CIRCULOS_8.y + 8, "text-anchor": "middle", class: r < 25 ? "cifra-familiar chica" : "cifra-familiar" }, grupo).textContent = cuantasDe[f.clave];
      crearSvg("text", { x: f.x, y: CIRCULOS_8.yNombre, "text-anchor": "middle", class: "nombre-familiar" }, grupo).textContent = f.nombre;
      circulos.set(f.clave, { grupo, r });
      const nombres = pintoras.filter((p) => p.relaciones.includes(f.clave)).map((p) => p.nombre);
      const boton = crearHtml("button", "boton-familiar");
      boton.type = "button";
      boton.dataset.familiar = f.clave;
      boton.style.left = `${(f.x - r).toFixed(1)}px`;
      boton.style.top = `${(CIRCULOS_8.y - r).toFixed(1)}px`;
      boton.style.width = boton.style.height = `${(2 * r).toFixed(1)}px`;
      boton.setAttribute("aria-label", `${f.nombre}: ${nombres.length} ${nombres.length === 1 ? "pintora" : "pintoras"} (${enLista.format(nombres)})`);
      document.querySelector("#familiares-8").append(boton);
      return boton;
    });

    // Cuadros: un botón por pintora, en orden cronológico, con la imagen de la escena 6 en miniatura (Crawford, vacío)
    const xCuadro = (i) => CUADROS_8.x0 + i * CUADROS_8.paso;
    const cuadros = pintoras.map((p, i) => {
      const boton = crearHtml("button", p.relaciones.length ? "cuadro-8" : "cuadro-8 sin-familiar");
      boton.type = "button";
      boton.dataset.pintora = p.id;
      boton.style.left = `${xCuadro(i).toFixed(1)}px`;
      if (imagenDe.has(p.id)) boton.style.backgroundImage = `url("img/${imagenDe.get(p.id)}")`;
      boton.setAttribute("aria-label", `${p.nombre}, ${familiaDe(p)}`);
      document.querySelector("#cuadros-8").append(boton);
      return boton;
    });

    // Hilos: de cada cuadro (y = 280) al borde de arriba de cada círculo de su familia, en curva
    const hilos = pintoras.flatMap((p, i) => p.relaciones.map((clave) => {
      const x = xCuadro(i) + CUADROS_8.ancho / 2;
      const destino = FAMILIARES_8.find((f) => f.clave === clave);
      const arriba = CIRCULOS_8.y - circulos.get(clave).r;
      const hilo = crearSvg("path", { d: `M${x.toFixed(1)} ${CUADROS_8.salidaHilo}C${x.toFixed(1)} 430 ${destino.x} ${(arriba - 150).toFixed(1)} ${destino.x} ${arriba.toFixed(1)}`, class: "hilo-8" }, capaHilos);
      hilo.dataset.pintora = p.id;
      hilo.dataset.familiar = clave;
      hilo.dataset.orden = i;
      return hilo;
    }));

    // Elegir una pintora: su nombre arriba (sin salirse de 72 a 1208 px), sus hilos y sus familiares destacados
    const elegirPintora = (i) => {
      const p = pintoras[i];
      svg.classList.add("con-eleccion");
      hilos.forEach((h) => h.classList.toggle("destacado", h.dataset.pintora === p.id));
      circulos.forEach(({ grupo }, clave) => grupo.classList.toggle("apagado", !p.relaciones.includes(clave)));
      cuadros.forEach((c, j) => c.classList.toggle("elegido", j === i));
      nombreElegida.textContent = p.nombre;
      const centro = xCuadro(i) + CUADROS_8.ancho / 2;
      nombreElegida.style.left = `${Math.min(Math.max(centro - nombreElegida.offsetWidth / 2, 72), 1208 - nombreElegida.offsetWidth).toFixed(1)}px`;
    };
    // Elegir un familiar: sus hilos y todas sus pintoras destacados; las demás, apagadas
    const elegirFamiliar = (clave) => {
      svg.classList.add("con-eleccion");
      hilos.forEach((h) => h.classList.toggle("destacado", h.dataset.familiar === clave));
      circulos.forEach(({ grupo }, otra) => grupo.classList.toggle("apagado", otra !== clave));
      cuadros.forEach((c, j) => {
        const suya = pintoras[j].relaciones.includes(clave);
        c.classList.toggle("elegido", suya);
        c.classList.toggle("apagado", !suya);
      });
      nombreElegida.textContent = "";
    };
    // Al salir, todo vuelve al estado inicial
    const soltar = () => {
      svg.classList.remove("con-eleccion");
      hilos.forEach((h) => h.classList.remove("destacado"));
      circulos.forEach(({ grupo }) => grupo.classList.remove("apagado"));
      cuadros.forEach((c) => c.classList.remove("elegido", "apagado"));
      nombreElegida.textContent = "";
    };
    // Ratón, clic y teclado hacen lo mismo
    const escuchar = (elemento, elegir) => {
      for (const evento of ["mouseenter", "focus", "click"]) elemento.addEventListener(evento, elegir);
      for (const evento of ["mouseleave", "blur"]) elemento.addEventListener(evento, soltar);
    };
    cuadros.forEach((c, i) => escuchar(c, () => elegirPintora(i)));
    botonesFamiliar.forEach((b) => escuchar(b, () => elegirFamiliar(b.dataset.familiar)));

    // Vista "Comparar": dos barras al 100 %. Arriba de cada una, el porcentaje y la cantidad; la parte de color, a escala,
    // es una cuadrícula con una persona por cuadro, y el resto de la barra, liso, dice cuántos no tienen un familiar
    // artista conocido. Pintoras: la revisión manual (22 de 26). Pintores: Wikidata, todos los que tienen QID (516 de 1.721)
    const comparadas = [h2.revision_manual, h2.wikidata.find((x) => x.grupo === "pintores" && x.denominador === "autores con QID")];
    const conFamiliar = pintoras.filter((p) => p.relaciones.length);
    if (conFamiliar.length !== h2.revision_manual.si) console.warn("Las pintoras con familiar artista no coinciden con revision_manual de hipotesis.json");
    const barras = ["pintoras", "pintores"].map((grupo, k) => {
      const { si, total, pct } = comparadas[k];
      const cabeza = document.querySelector(`#cabeza-${grupo}`), barra = document.querySelector(`#barra-${grupo}`);
      cabeza.querySelector(".porcentaje-barra").textContent = `${Math.round(pct)} %`;
      cabeza.querySelector(".cuantos-barra").textContent = CUANTOS_COMPARAR[k](si, total);
      // Largo de la parte de color, a escala, y en el resto, cuántos no tienen un familiar artista conocido
      const largo = BARRAS_8.ancho * si / total;
      const relleno = barra.querySelector(".relleno-barra"), resto = barra.querySelector(".resto-barra");
      relleno.style.width = `${largo.toFixed(2)}px`;
      resto.style.left = `${largo.toFixed(2)}px`;
      resto.replaceChildren(crearHtml("span", "resto-cifra", formatoNumero(total - si)), " ",
        crearHtml("span", "resto-texto", "sin familiar"), " ", crearHtml("span", "resto-texto", "artista conocido"));
      // Cuadrícula sin lugares vacíos: las columnas salen de dividir la cantidad por las filas. Se llena por filas,
      // de izquierda a derecha. Entre un cuadro y otro queda un hueco; en los bordes de la barra, no
      const { filas, hueco } = CUADRICULAS_8[k];
      const columnas = si / filas;
      if (!Number.isInteger(columnas)) console.warn(`Los ${si} ${grupo} con familiar artista no llenan ${filas} filas sin dejar lugares vacíos`);
      const ancho = largo / columnas, alto = BARRAS_8.alto / filas, medio = hueco / 2;
      const lugar = (i) => {
        const c = i % columnas, f = Math.floor(i / columnas);
        const x = c * ancho + (c ? medio : 0), y = f * alto + (f ? medio : 0);
        return { x, y, w: (c + 1) * ancho - (c < columnas - 1 ? medio : 0) - x, h: (f + 1) * alto - (f < filas - 1 ? medio : 0) - y };
      };
      return { barra, relleno, resto, lugar, si, total, pct };
    });
    const [barraPintoras, barraPintores] = barras;

    // Pintores: un cuadrito por cada uno con un familiar artista, sin imagen, en un solo SVG. No son interactivos:
    // para los lectores de pantalla, la barra entera es una sola frase
    barraPintores.relleno.setAttribute("height", BARRAS_8.alto);
    barraPintores.relleno.setAttribute("width", (BARRAS_8.ancho * barraPintores.si / barraPintores.total).toFixed(2));
    for (let i = 0; i < barraPintores.si; i++) {
      const { x, y, w, h } = barraPintores.lugar(i);
      crearSvg("rect", { x: x.toFixed(2), y: y.toFixed(2), width: w.toFixed(2), height: h.toFixed(2), class: "cuadrito-pintor" }, barraPintores.relleno);
    }
    barraPintores.barra.setAttribute("role", "img");
    barraPintores.barra.setAttribute("aria-label", fraseBarraPintores(barraPintores.si, barraPintores.total, Math.round(barraPintores.pct)));

    // Pintoras: un botón por cada una con un familiar artista, con su cuadro de la escena 6 teñido de amarillo.
    // Al elegirlo, el cuadro recupera su color (la capa teñida se desvanece) y aparece el nombre; con un clic, su ficha
    barraPintoras.relleno.setAttribute("role", "group");
    barraPintoras.relleno.setAttribute("aria-label", `Barra de las pintoras: un cuadro por cada una de las ${conFamiliar.length} con un familiar artista`);
    const nombreCuadro = document.querySelector("#nombre-cuadro");
    const cuadrosComparar = conFamiliar.map((p, i) => {
      const { x, y, w, h } = barraPintoras.lugar(i);
      const boton = crearHtml("button", "cuadro-comparar", crearHtml("span", "tinte-cuadro", crearHtml("span", "tinte-imagen")));
      boton.type = "button";
      boton.dataset.pintora = p.id;
      Object.assign(boton.style, { left: `${x.toFixed(2)}px`, top: `${y.toFixed(2)}px`, width: `${w.toFixed(2)}px`, height: `${h.toFixed(2)}px` });
      if (imagenDe.has(p.id)) {
        const imagen = `url("img/${imagenDe.get(p.id)}")`;
        boton.style.backgroundImage = imagen;
        boton.querySelector(".tinte-imagen").style.backgroundImage = imagen;
      }
      boton.setAttribute("aria-label", `${p.nombre}, ${familiaDe(p)}. Ver su ficha en la escena 6`);
      // El nombre, 8 px por encima del borde de abajo del cuadro, centrado en él y sin salirse de la parte de color
      const elegir = () => {
        cuadrosComparar.forEach((c) => c.classList.toggle("elegido", c === boton));
        nombreCuadro.textContent = p.nombre;
        const barraY = barraPintoras.barra.offsetTop, centro = BARRAS_8.x + x + w / 2;
        const desde = BARRAS_8.x + NOMBRE_CUADRO.margen, hasta = BARRAS_8.x + barraPintoras.relleno.offsetWidth - NOMBRE_CUADRO.margen - nombreCuadro.offsetWidth;
        nombreCuadro.style.left = `${Math.min(Math.max(centro - nombreCuadro.offsetWidth / 2, desde), hasta).toFixed(1)}px`;
        nombreCuadro.style.top = `${(barraY + y + h - NOMBRE_CUADRO.sobreElBorde - nombreCuadro.offsetHeight).toFixed(1)}px`;
      };
      const soltarCuadro = () => {
        boton.classList.remove("elegido");
        nombreCuadro.textContent = "";
      };
      for (const evento of ["mouseenter", "focus"]) boton.addEventListener(evento, elegir);
      for (const evento of ["mouseleave", "blur"]) boton.addEventListener(evento, soltarCuadro);
      boton.addEventListener("click", () => verFicha(p.id));
      barraPintoras.relleno.append(boton);
      return boton;
    });

    // Al entrar en "Comparar", las dos barras se llenan de izquierda a derecha a la vez (se destapan con clip-path) y
    // después aparecen las cantidades del resto de cada barra. Sin animación si se pidió reducir el movimiento
    let animacionesComparar = [];
    const animarComparar = () => {
      if (movimientoReducido.matches) return;
      animacionesComparar.forEach((a) => a.finish());
      animacionesComparar = [
        ...barras.map(({ relleno }) => relleno.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
          { duration: DURACION_LLENADO, easing: "ease-in-out", fill: "backwards" })),
        ...barras.map(({ resto }) => resto.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURACION_RESTO, delay: DURACION_LLENADO, fill: "backwards" })),
      ];
    };

    // Botones de arriba: cambian de vista y de entrada
    const ponerVista = (vista) => {
      animacionesHilos.forEach((a) => a.finish());
      animacionesComparar.forEach((a) => a.finish());
      soltar();
      cuadrosComparar.forEach((c) => c.classList.remove("elegido"));
      nombreCuadro.textContent = "";
      escena.dataset.vista = vista;
      escena.querySelectorAll(".botones-vista .boton-vista").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vista === vista)));
      document.querySelector("#vista-hilos").hidden = vista !== "hilos";
      document.querySelector("#vista-comparar").hidden = vista !== "comparar";
      document.querySelector("#entrada-8").textContent = vista === "hilos" ? entradaHilos(h2.revision_manual.si, h2.revision_manual.total) : ENTRADA_COMPARAR;
    };
    escena.querySelectorAll(".botones-vista .boton-vista").forEach((b) => b.addEventListener("click", () => {
      const cambia = escena.dataset.vista !== b.dataset.vista;
      ponerVista(b.dataset.vista);
      if (cambia && b.dataset.vista === "comparar") animarComparar();
    }));

    // Al entrar en la escena, los hilos se dibujan desde los cuadros hacia abajo: cada trazo empieza "escondido"
    // en una raya de su mismo largo y la raya se corre hasta mostrarlo entero. Si se vuelve a la escena con
    // "Comparar" a la vista, se anima esa vista. Sin animación si se pidió reducir el movimiento
    let animacionesHilos = [];
    escena.addEventListener("escena-visible", () => {
      if (escena.dataset.vista === "comparar") animarComparar();
      if (movimientoReducido.matches || escena.dataset.vista !== "hilos") return;
      animacionesHilos.forEach((a) => a.finish());
      animacionesHilos = hilos.map((h) => {
        const largo = h.getTotalLength();
        return h.animate([{ strokeDasharray: `${largo} ${largo}`, strokeDashoffset: largo }, { strokeDasharray: `${largo} ${largo}`, strokeDashoffset: 0 }],
          { duration: 900, delay: Number(h.dataset.orden) * 25, easing: "ease-in-out", fill: "backwards" });
      });
    });

    // Versión en texto: cada pintora con sus familiares, cuántas hay por familiar y la comparación
    const lista = crearHtml("ul", "", ...pintoras.map((p) => crearHtml("li", "",
      `${p.nombre}: ${p.relaciones.length ? enLista.format(p.relaciones.map((r) => RELACIONES[r])) : SIN_FAMILIAR[p.familia_artista]}.`)));
    const [ellas, ellos] = comparadas;
    document.querySelector("#texto-8").replaceChildren(
      crearHtml("h3", "", "Las 26 y sus familiares artistas"), lista,
      crearHtml("p", "", `Por familiar: ${FAMILIARES_8.map((f) => `${f.nombre.toLowerCase()}, ${cuantasDe[f.clave]}`).join("; ")}.`),
      crearHtml("h3", "", "Comparar con los pintores"),
      crearHtml("p", "", `Con un familiar artista: el ${Math.round(ellas.pct)} % de las pintoras (${ellas.si} de ${ellas.total}), según la revisión a mano, `
        + `y el ${Math.round(ellos.pct)} % de los pintores (${formatoNumero(ellos.si)} de ${formatoNumero(ellos.total)}), según Wikidata.`),
      crearHtml("p", "", `Sin un familiar artista conocido: ${ellas.total - ellas.si} pintoras y ${formatoNumero(ellos.total - ellos.si)} pintores.`),
      crearHtml("p", "", document.querySelector("#nota-comparar").textContent));

    document.querySelector("#vista-hilos .nota-8").textContent = notaHilos(h2.varias_relaciones);
    ponerVista("hilos");
  })
  .catch((error) => console.error(error));
