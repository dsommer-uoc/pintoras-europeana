// Escena 7: cuántas son.
// Una columna por siglo o por década, con el color de su siglo; al elegir una, los nombres de sus pintoras.
// Cada columna es el 100 % de los autores de género conocido; la franja amarilla de abajo es la parte de pintoras,
// a escala real (2,82 % de 360 px = 10 px). Cifras de data/hipotesis.json.

const COLUMNAS_7 = { x0: 72, ancho: 1136, alto: 360, anchoSiglo: 208, pasoSiglo: 232, huecoDecada: 4 };
const COLOR_DEL_SIGLO = { 15: "var(--pared-xv)", 16: "var(--pared-xvi)", 17: "var(--pared-xvii)", 18: "var(--pared-xviii)", 19: "var(--pared-xix)" };

// Entrada y nota de cada vista
const ENTRADAS_7 = {
  siglo: "Su proporción crece con el tiempo, pero ni en el XIX llega al 3 %. La franja amarilla muestra cuántas son.",
  decada: "Por década los porcentajes saltan mucho. Con tan pocas pintoras, una sola alcanza para cambiarlos.",
};
// En la nota por siglo, los 205 autores de los que no se sabe si eran hombres o mujeres salen de resumen.json
const NOTAS_7 = {
  siglo: (desconocidos) => `Quedan afuera los ${formatoNumero(desconocidos)} autores de los que no se sabe si eran hombres o mujeres. Las obras son las seleccionadas en Europeana.`,
  decada: () => "Algunas obras tienen una fecha aproximada. En esos casos se tomó el año del medio. Una pintora puede aparecer en más de una década si tiene obras de distintos años.",
};
const SOBRE_IDENTIFICADOS = "de los autores identificados como hombre o mujer";  // Para lectores de pantalla y tablas


// Porcentaje con coma, hasta dos decimales y sin ceros finales: 2.82 -> "2,82", 0.3 -> "0,3", 0 -> "0"
function porcentajeTexto(valor) {
  return valor.toFixed(2).replace(/\.?0+$/, "").replace(".", ",");
}


// "2 pintoras y 293 pintores", en singular si hace falta
function cuantas(pintoras, pintores) {
  return `${pintoras} ${pintoras === 1 ? "pintora" : "pintoras"} y ${formatoNumero(pintores)} ${pintores === 1 ? "pintor" : "pintores"}`;
}


// Tabla para la versión en texto (lectores de pantalla)
function crearTabla(titulo, encabezados, filas) {
  const tabla = crearHtml("table", "", crearHtml("caption", "", titulo));
  tabla.append(crearHtml("tr", "", ...encabezados.map((e) => {
    const celda = crearHtml("th", "", e);
    celda.scope = "col";
    return celda;
  })));
  filas.forEach((fila) => tabla.append(crearHtml("tr", "", ...fila.map((valor) => crearHtml("td", "", String(valor))))));
  return tabla;
}


// Nombres de las pintoras de una columna, para los lectores de pantalla y las tablas: " Pintoras: A, B y C."
function nombresParaLectores(nombres) {
  return nombres.length ? ` Pintoras: ${enLista.format(nombres)}.` : "";
}


Promise.all([cargar("hipotesis"), cargar("resumen"), cargar("pintoras")])
  .then(([{ h1 }, { totales }, { pintoras }]) => {
    const escena = document.querySelector("#escena-7");
    const capaSiglos = document.querySelector("#capa-siglos");
    const capaDecadas = document.querySelector("#capa-decadas");
    const detalle = document.querySelector("#detalle-decada");
    const botones = [...escena.querySelectorAll(".boton-vista")];
    // Cada columna trae los id de sus pintoras (pintoras_ids). En pantalla va el nombre corto, que cabe en la columna;
    // para los lectores de pantalla, el nombre completo
    const pintoraDe = new Map(pintoras.map((p) => [p.id, p]));
    const cortos = (ids) => ids.map((id) => pintoraDe.get(id).nombre_corto);
    const completos = (ids) => ids.map((id) => pintoraDe.get(id).nombre);

    // Ratón, clic y teclado hacen lo mismo: al entrar en la columna se elige y al salir se suelta
    const escuchar = (columna, elegir, soltar) => {
      for (const evento of ["mouseenter", "focus", "click"]) columna.addEventListener(evento, elegir);
      for (const evento of ["mouseleave", "blur"]) columna.addEventListener(evento, soltar);
    };

    // Columnas por siglo: el siglo arriba, el porcentaje de pintoras encima de la franja y, debajo, las cantidades.
    // Al elegir una columna aparecen dentro los nombres de sus pintoras (si no tiene, nada)
    const columnasSiglo = [];
    for (const [i, s] of h1.por_siglo.entries()) {
      const x = COLUMNAS_7.x0 + i * COLUMNAS_7.pasoSiglo;
      const parte = s.pintoras / (s.pintoras + s.pintores);
      const obras = `${porcentajeTexto(s.pct_obras)} % de las obras`;
      const columna = crearHtml("div", "columna-7 columna-siglo",
        crearHtml("span", "siglo-7", `Siglo ${ROMANOS[s.siglo]}`),
        crearHtml("span", s.pintoras ? "porcentaje-7 con-pintoras" : "porcentaje-7", `${porcentajeTexto(s.pct_personas)} %`),
        crearHtml("span", "franja-7"));
      if (s.pintoras) columna.append(crearHtml("ul", "nombres-7", ...cortos(s.pintoras_ids).map((n) => crearHtml("li", "", n))));
      columna.style.left = `${x}px`;
      columna.style.setProperty("--color", COLOR_DEL_SIGLO[s.siglo]);
      columna.style.setProperty("--franja", `${(parte * COLUMNAS_7.alto).toFixed(2)}px`);
      columna.tabIndex = 0;
      columna.setAttribute("role", "img");
      columna.setAttribute("aria-label", `Siglo ${ROMANOS[s.siglo]}: ${cuantas(s.pintoras, s.pintores)}, `
        + `${porcentajeTexto(s.pct_personas)} % ${SOBRE_IDENTIFICADOS}. ${obras}.${nombresParaLectores(completos(s.pintoras_ids))}`);
      escuchar(columna, () => columnasSiglo.forEach((c) => c.classList.toggle("elegida", c === columna)),
        () => columna.classList.remove("elegida"));
      columnasSiglo.push(columna);
      const pie = crearHtml("p", "pie-siglo", crearHtml("strong", "", cuantas(s.pintoras, s.pintores)), obras);
      pie.style.left = `${x}px`;
      pie.setAttribute("aria-hidden", "true");  // Lo mismo que dice la columna a los lectores de pantalla
      capaSiglos.append(columna, pie);
    }

    // Columnas por década: 48, de 1400 a 1870. En la vista por siglo cada una ocupa su parte de la columna de su siglo;
    // en la vista por década se reparten por toda la línea, con 4 px entre una y otra
    const decadas = h1.por_decada;
    const sigloDe = (decada) => Math.floor(decada / 100) + 1;
    const paso = (COLUMNAS_7.ancho + COLUMNAS_7.huecoDecada) / decadas.length;
    decadas.forEach((d, k) => {
      const delSiglo = decadas.filter((otra) => sigloDe(otra.decada) === sigloDe(d.decada));
      const anchoEnSiglo = COLUMNAS_7.anchoSiglo / delSiglo.length;
      const xSiglo = COLUMNAS_7.x0 + (sigloDe(d.decada) - 15) * COLUMNAS_7.pasoSiglo + delSiglo.indexOf(d) * anchoEnSiglo;
      const xDecada = COLUMNAS_7.x0 + k * paso;
      const parte = d.pintoras / (d.pintoras + d.pintores);
      const columna = crearHtml("div", "columna-7 columna-decada", crearHtml("span", "franja-7"));
      columna.style.setProperty("--x-siglo", `${xSiglo.toFixed(2)}px`);
      columna.style.setProperty("--ancho-siglo", `${anchoEnSiglo.toFixed(2)}px`);
      columna.style.setProperty("--x-decada", `${xDecada.toFixed(2)}px`);
      columna.style.setProperty("--ancho-decada", `${(paso - COLUMNAS_7.huecoDecada).toFixed(2)}px`);
      columna.style.setProperty("--color", COLOR_DEL_SIGLO[sigloDe(d.decada)]);
      columna.style.setProperty("--franja", `${(parte * COLUMNAS_7.alto).toFixed(2)}px`);
      columna.tabIndex = 0;
      columna.setAttribute("role", "img");
      columna.setAttribute("aria-label", `Década de ${d.decada}: ${cuantas(d.pintoras, d.pintores)}, `
        + `${porcentajeTexto(parte * 100)} % ${SOBRE_IDENTIFICADOS}.${nombresParaLectores(completos(d.pintoras_ids))}`);
      // Con el ratón, un clic o el teclado, sus cifras aparecen debajo y, si tiene pintoras, sus nombres en amarillo.
      // Empiezan donde empieza la columna; si no caben antes de 1208 px, se alinean a la derecha en ese margen
      const mostrarDetalle = () => {
        detalle.replaceChildren(crearHtml("strong", "", cuantas(d.pintoras, d.pintores)), `Década de ${d.decada} · ${porcentajeTexto(parte * 100)} %`);
        if (d.pintoras) detalle.append(crearHtml("span", "nombres-decada", enLista.format(cortos(d.pintoras_ids))));
        const limite = COLUMNAS_7.x0 + COLUMNAS_7.ancho - detalle.offsetWidth;
        detalle.classList.toggle("a-la-derecha", xDecada > limite);
        detalle.style.left = `${Math.min(xDecada, limite).toFixed(1)}px`;
      };
      escuchar(columna, mostrarDetalle, () => detalle.replaceChildren());
      capaDecadas.append(columna);
    });
    // El nombre de cada siglo arriba de su grupo de décadas y su primer año debajo
    for (const siglo of [15, 16, 17, 18, 19]) {
      const primera = decadas.findIndex((d) => sigloDe(d.decada) === siglo);
      const x = `${(COLUMNAS_7.x0 + primera * paso).toFixed(2)}px`;
      const nombre = crearHtml("p", "grupo-decadas", `Siglo ${ROMANOS[siglo]}`);
      const anio = crearHtml("p", "anio-decadas", String(decadas[primera].decada));
      nombre.style.left = x;
      anio.style.left = x;
      nombre.setAttribute("aria-hidden", "true");
      anio.setAttribute("aria-hidden", "true");
      capaDecadas.append(nombre, anio);
    }

    // Versión en texto: una tabla por vista, con los nombres de las pintoras de cada fila
    const nombresEnTabla = (ids) => (ids.length ? enLista.format(completos(ids)) : "Ninguna");
    document.querySelector("#tablas-7").replaceChildren(
      crearTabla("Pintoras y pintores por siglo", ["Siglo", "Pintoras", "Pintores", `Pintoras sobre el total ${SOBRE_IDENTIFICADOS}`, "Obras con autora entre las seleccionadas en Europeana", "Nombres de las pintoras"],
        h1.por_siglo.map((s) => [`Siglo ${ROMANOS[s.siglo]}`, s.pintoras, formatoNumero(s.pintores), `${porcentajeTexto(s.pct_personas)} %`, `${porcentajeTexto(s.pct_obras)} %`, nombresEnTabla(s.pintoras_ids)])),
      crearTabla("Pintoras y pintores por década (con una fecha aproximada, cuenta el año intermedio)", ["Década", "Pintoras", "Pintores", `Pintoras sobre el total ${SOBRE_IDENTIFICADOS}`, "Nombres de las pintoras"],
        decadas.map((d) => [d.decada, d.pintoras, formatoNumero(d.pintores), `${porcentajeTexto(d.pintoras / (d.pintoras + d.pintores) * 100)} %`, nombresEnTabla(d.pintoras_ids)])));

    // Botones: cambian la vista (las transiciones están en el CSS), la entrada y la nota
    const ponerVista = (vista) => {
      animacionesEntrada.forEach((a) => a.finish());
      escena.dataset.vista = vista;
      botones.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vista === vista)));
      document.querySelector("#entrada-7").textContent = ENTRADAS_7[vista];
      document.querySelector("#nota-7").textContent = NOTAS_7[vista](totales.desconocidos);
      capaSiglos.inert = vista !== "siglo";   // La capa que no se ve no recibe el foco del teclado
      capaDecadas.inert = vista !== "decada";
      detalle.replaceChildren();
      columnasSiglo.forEach((c) => c.classList.remove("elegida"));
    };
    botones.forEach((boton) => boton.addEventListener("click", () => {
      if (escena.dataset.vista !== boton.dataset.vista) ponerVista(boton.dataset.vista);
    }));

    // Al entrar en la escena, las columnas crecen desde abajo (se destapan con clip-path, así el texto no se deforma)
    // y después aparecen las franjas, los porcentajes y las cantidades. Sin animación si se pidió reducir el movimiento
    let animacionesEntrada = [];
    escena.addEventListener("escena-visible", () => {
      if (movimientoReducido.matches) return;
      animacionesEntrada.forEach((a) => a.finish());
      const capa = escena.dataset.vista === "siglo" ? capaSiglos : capaDecadas;
      const columnas = [...capa.querySelectorAll(".columna-7")];
      const espera = columnas.length > 10 ? 12 : 80;   // Entre una columna y la siguiente
      const despues = 600 + (columnas.length - 1) * espera;
      animacionesEntrada = [
        ...columnas.map((c, i) => c.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
          { duration: 600, delay: i * espera, easing: "ease-out", fill: "backwards" })),
        ...[...capa.querySelectorAll(".franja-7")].map((f) => f.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }],
          { duration: 400, delay: despues, easing: "ease-out", fill: "backwards" })),
        ...[...capa.querySelectorAll(".porcentaje-7, .pie-siglo, .grupo-decadas, .anio-decadas")].map((t) => t.animate([{ opacity: 0 }, { opacity: 1 }],
          { duration: 400, delay: despues, fill: "backwards" })),
      ];
    });

    ponerVista("siglo");
  })
  .catch((error) => console.error(error));
