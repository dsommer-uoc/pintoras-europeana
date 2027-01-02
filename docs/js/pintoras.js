// Escena 6: las 26, una por una.
// Arriba, el cuadro y la ficha de la pintora elegida: datos de data/pintoras.json; imagen, crédito y texto alternativo
// de img/imagenes.json. Abajo, la línea de 1400 a 1874 con las 26 y, detrás, la sombra de cuántos autores tienen
// su primera obra en cada época (data/autores.json). Las escenas 9 y 10 abren aquí la ficha de una pintora (verFicha).

const LINEA_26 = { desde: 1400, hasta: 1874, x0: 72, x1: 1208, y: 664 };
const PASO_PILA = 16;                  // Si dos puntos están a menos de 16 px, el segundo sube 16 px
const SOMBRA = { sigma: 9, alto: 88 };  // Curva gaussiana de 9 años; el punto más alto mide 88 px
const FECHA_A_LA_IZQUIERDA = 1130;      // Desde esta x, la fecha de la elegida va a la izquierda de su línea
const NOTA_FUERA_DE_LOS_DATOS = "Este cuadro no está en los datos de Europeana.";  // Marianne Loir: su cuadro viene de Wikimedia Commons

// Regla de tres de D3: convierte un año en una x. anioAX(1400) = 72 y anioAX(1874) = 1208
const anioAX = d3.scaleLinear().domain([LINEA_26.desde, LINEA_26.hasta]).range([LINEA_26.x0, LINEA_26.x1]);


// Desde otras escenas (la 9 y la 10): muestro la ficha de la pintora con ese id y voy a la escena 6.
// Primero la ficha, así el fondo de fuera ya toma el color de su siglo. Después le paso el foco a su punto,
// para que quien usa el teclado siga desde ahí (la escena de la que viene queda inerte y lo perdería)
function verFicha(id) {
  document.dispatchEvent(new CustomEvent("ver-pintora", { detail: { id } }));
  irA(escenas.indexOf(document.querySelector("#escena-6")));
  document.querySelector(`#puntos-26 [data-id="${id}"]`)?.focus({ preventScroll: true });
}


// Función de error, para saber qué parte de una curva gaussiana cae dentro del periodo. JavaScript no la trae:
// uso la aproximación de Abramowitz y Stegun (fórmula 7.1.26), con un error menor que 0,0000002
function erf(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return Math.sign(x) * y;
}


// Sombra: cuántos autores tienen su primera obra en cada año, suavizado con una curva gaussiana de 9 años.
// Cerca de 1400 y de 1874 parte de cada curva cae fuera del periodo: divido por la parte que queda dentro,
// para que los bordes no bajen solo por estar en el borde. Devuelvo el trazo y el año más alto
function calcularSombra(anios) {
  const porAnio = d3.rollup(anios, (v) => v.length, (anio) => anio);
  const z = SOMBRA.sigma * Math.SQRT2;
  const valores = d3.range(LINEA_26.desde, LINEA_26.hasta + 1).map((t) => {
    let suma = 0;
    for (const [anio, cuantos] of porAnio) suma += cuantos * Math.exp(-0.5 * ((t - anio) / SOMBRA.sigma) ** 2);
    const dentro = (erf((LINEA_26.hasta - t) / z) - erf((LINEA_26.desde - t) / z)) / 2;
    return [t, suma / dentro];
  });
  const [anioMasAlto, maximo] = d3.greatest(valores, ([, v]) => v);
  const altoY = d3.scaleLinear().domain([0, maximo]).range([LINEA_26.y, LINEA_26.y - SOMBRA.alto]);
  const trazo = d3.area().x(([t]) => anioAX(t)).y0(LINEA_26.y).y1(([, v]) => altoY(v))(valores);
  return { trazo, anioMasAlto };
}


// Apilo los puntos cercanos: cada uno queda en su año exacto, en la fila más baja donde no haya otro a menos de 16 px
// (las pintoras vienen ordenadas por año, así que las anteriores están a su izquierda). Devuelvo la fila de cada uno
function apilarPuntos(xs) {
  const filas = [];
  xs.forEach((x, i) => {
    let fila = 0;
    while (xs.some((otra, j) => j < i && filas[j] === fila && x - otra < PASO_PILA)) fila++;
    filas.push(fila);
  });
  return filas;
}


// Obra de la ficha: la de su imagen, si la pintora tiene una; si no, la de su primera fecha.
// Si la imagen es de un cuadro que no está en los datos (Loir), el título, la fecha y el museo salen de imagenes.json
function obraDeLaFicha(pintora, imagen) {
  if (imagen && !imagen.obra) {
    return { titulo: imagen.titulo, fecha_texto: imagen.fecha_texto, museo: imagen.museo, fueraDeLosDatos: true };
  }
  if (imagen) return pintora.obras.find((o) => o.id === imagen.obra);
  return pintora.obras.find((o) => o.anio === pintora.anio_posicion && !o.fecha_dudosa);
}


// Enlace que se abre en otra pestaña. Lo que va en paraLectores solo lo oyen los lectores de pantalla
function crearEnlace(texto, direccion, paraLectores) {
  const enlace = crearHtml("a", "", texto, crearHtml("span", "solo-lectores", paraLectores));
  enlace.href = direccion;
  enlace.target = "_blank";
  enlace.rel = "noopener";
  return enlace;
}


// Cuadro: la imagen con su crédito debajo ("Imagen: Rijksmuseum" o "Imagen: Wikimedia Commons", con el enlace a su página).
// Sin imagen, el aviso y el enlace a la obra en Europeana (con su título en pantalla para los lectores), y sin crédito
function llenarMarco(marco, credito, obra, titulo, imagen) {
  if (imagen) {
    const img = document.createElement("img");
    img.src = `img/${imagen.archivo}`;
    img.width = 396;
    img.height = 528;
    img.alt = imagen.alt;
    marco.replaceChildren(img);
    credito.replaceChildren(crearEnlace(`Imagen: ${imagen.fuente}`, imagen.pagina, " (página de la imagen, se abre en otra pestaña)"));
    return;
  }
  const enlace = crearEnlace("Ver en Europeana", obra.enlace, `: «${titulo}» (se abre en otra pestaña)`);
  marco.replaceChildren(crearHtml("div", "sin-imagen", crearHtml("p", "", "Imagen no disponible"), crearHtml("p", "", enlace)));
  credito.replaceChildren();
}


// Ficha: siglo, nombre, lugar y años de vida, obra (con su título en pantalla) y museo, familia artista y Wikipedias.
// Si falta el lugar, los años de vida o la familia artista, esa línea no aparece
function llenarFicha(ficha, pintora, obra, titulo) {
  const partes = [crearHtml("p", "ficha-siglo", `Siglo ${ROMANOS[pintora.siglo]}`), crearHtml("h3", "ficha-nombre", pintora.nombre)];
  const vida = [pintora.lugar_nacimiento, pintora.nacimiento && pintora.muerte ? `${pintora.nacimiento}-${pintora.muerte}` : null];
  if (vida.some(Boolean)) partes.push(crearHtml("p", "ficha-vida", vida.filter(Boolean).join(", ")));
  // La obra va sin año si su fecha es dudosa (Kilpack). Si el cuadro no está en los datos (Loir), lo aclaro debajo
  const lineasObra = [crearHtml("em", "", titulo)];
  if (!obra.fecha_dudosa) lineasObra.push(`, ${obra.fecha_texto}`);
  lineasObra.push(document.createElement("br"), obra.museo);
  if (obra.fueraDeLosDatos) lineasObra.push(document.createElement("br"), NOTA_FUERA_DE_LOS_DATOS);
  partes.push(crearHtml("p", "ficha-obra", ...lineasObra));
  const extra = [];
  if (pintora.relaciones.length) extra.push(`Familia artista: ${enLista.format(pintora.relaciones.map((r) => RELACIONES[r]))}`, document.createElement("br"));
  extra.push(pintora.wikipedias_texto);
  partes.push(crearHtml("p", "ficha-extra", ...extra));
  ficha.replaceChildren(...partes);
}


Promise.all([cargar("pintoras"), cargar("autores"), cargar("imagenes", "img")])
  .then(([{ pintoras }, { autores }, { imagenes }]) => {
    const escena = document.querySelector("#escena-6");
    const svg = document.querySelector("#linea-26");
    const marco = document.querySelector("#marco-ficha");
    const credito = document.querySelector("#credito-imagen");
    const ficha = document.querySelector("#ficha-pintora");
    const anterior = document.querySelector("#pintora-anterior");
    const siguiente = document.querySelector("#pintora-siguiente");
    const imagenDe = new Map(imagenes.map((imagen) => [imagen.pintora, imagen]));  // Una imagen por pintora, como mucho

    // Sombra y años de la línea. El primer año va alineado a la izquierda y el último a la derecha
    const sombra = calcularSombra(autores.map((a) => a.anio));
    svg.querySelector("#sombra-autores").setAttribute("d", sombra.trazo);
    for (const anio of [1400, 1500, 1600, 1700, 1800, 1874]) {
      const alineacion = anio === LINEA_26.desde ? "start" : anio === LINEA_26.hasta ? "end" : "middle";
      crearSvg("text", { x: anioAX(anio).toFixed(1), y: 698, "text-anchor": alineacion, class: "anio-26" }, svg.querySelector("#anios-26"))
        .textContent = anio;
    }
    // La sombra, contada para los lectores de pantalla
    escena.append(crearHtml("p", "solo-lectores", `La sombra es más alta hacia ${sombra.anioMasAlto}: es la época con más autores.`));

    // Un botón por pintora, en su año exacto (anio_posicion) y en su fila de la pila
    const xs = pintoras.map((p) => anioAX(p.anio_posicion));
    const ys = apilarPuntos(xs).map((fila) => LINEA_26.y - fila * PASO_PILA);
    const puntos = pintoras.map((pintora, i) => {
      const boton = crearHtml("button", "punto-26");
      boton.type = "button";
      boton.dataset.id = pintora.id;
      boton.setAttribute("aria-label", `${pintora.nombre}, ${pintora.fecha_texto}`);
      boton.style.left = `${xs[i].toFixed(2)}px`;
      boton.style.top = `${ys[i]}px`;
      boton.addEventListener("click", () => mostrar(i));
      return boton;
    });
    document.querySelector("#puntos-26").append(...puntos);

    // Botones Anterior y Siguiente: llevan el nombre corto de la pintora y se ocultan si no hay otra.
    // Si el que se oculta tenía el foco, se lo paso al otro para no perderlo
    let actual = 0;
    const ponerBoton = (boton, pintora, otro) => {
      const teniaFoco = document.activeElement === boton;
      boton.hidden = !pintora;
      if (pintora) boton.querySelector("strong").textContent = pintora.nombre_corto;
      if (teniaFoco && boton.hidden) otro.focus();
    };
    anterior.addEventListener("click", () => mostrar(actual - 1));
    siguiente.addEventListener("click", () => mostrar(actual + 1));

    // Muestro la pintora i: cuadro, ficha, punto grande con su fecha, botones y color del siglo
    function mostrar(i) {
      actual = i;
      const pintora = pintoras[i];
      const imagen = imagenDe.get(pintora.id);
      const obra = obraDeLaFicha(pintora, imagen);
      // El título en pantalla, en español (js/titulos.js). Si faltara, aviso y uso el de los datos
      const titulo = TITULOS_EN_PANTALLA[pintora.nombre];
      if (!titulo) console.warn(`Falta el título en pantalla de ${pintora.nombre}`);
      llenarMarco(marco, credito, obra, titulo ?? obra.titulo, imagen);
      llenarFicha(ficha, pintora, obra, titulo ?? obra.titulo);
      puntos.forEach((punto, j) => {
        if (j === i) punto.setAttribute("aria-current", "true");
        else punto.removeAttribute("aria-current");
      });
      // La línea sube desde el punto hasta la fecha. Cerca del final de la línea, la fecha va a la izquierda
      svg.querySelector("#marca-elegida").setAttribute("d", `M${xs[i].toFixed(1)} ${ys[i]}V560`);
      const fecha = svg.querySelector("#anio-elegida");
      const aLaIzquierda = xs[i] > FECHA_A_LA_IZQUIERDA;
      fecha.setAttribute("x", (xs[i] + (aLaIzquierda ? -8 : 8)).toFixed(1));
      fecha.setAttribute("text-anchor", aLaIzquierda ? "end" : "start");
      fecha.textContent = pintora.fecha_texto;
      ponerBoton(anterior, pintoras[i - 1], siguiente);
      ponerBoton(siguiente, pintoras[i + 1], anterior);
      // Si cambia el siglo, cambio la pared y el suelo, y aviso a js/recorrido.js para que cambie el fondo de fuera
      if (escena.dataset.siglo !== String(pintora.siglo)) {
        escena.dataset.siglo = pintora.siglo;
        escena.dispatchEvent(new CustomEvent("fondo-cambiado"));
      }
    }

    // Pedido de otra escena (verFicha): muestro a esa pintora
    document.addEventListener("ver-pintora", (evento) => {
      const i = pintoras.findIndex((p) => p.id === evento.detail.id);
      if (i === -1) console.warn(`No encuentro la pintora ${evento.detail.id} en pintoras.json`);
      else mostrar(i);
    });

    // Al entrar se ve la primera, Catarina van Hemessen
    mostrar(0);
  })
  .catch((error) => console.error(error));
