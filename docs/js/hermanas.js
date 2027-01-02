// Escena 9: las hermanas. Siete familias con los nombres de js/nombres_hermanas.js.
// Las pintoras de la selección llevan el cuadro de la escena 6 (img/imagenes.json) y son botones que abren su ficha;
// las hermanas que no aparecen son marcos vacíos. Al elegir un cuadro o un marco aparece el nombre completo.

const MARCOS_9 = { ancho: 78, paso: 84, bajoTitulo: 55 };  // Cada cuadro mide 78 x 102 y hay 6 px entre uno y otro
// Dos filas: arriba, las Anguissola en 72 y las Volò en 630 (al lado va el texto sobre ellas);
// abajo, las otras cinco familias repartidas de 72 a 1208 con el mismo espacio entre una y otra
const FILAS_9 = [{ top: 193, desde: 0, x: [72, 630] }, { top: 411, desde: 2 }];
const BORDES_9 = { izquierda: 72, derecha: 1208 };
const ENTRE_CUADROS_9 = 90, ENTRE_MARCOS_9 = 50, APARECER_9 = 400;  // Milisegundos de la animación de entrada

// La entrada empieza con una cifra ("Ocho de las 26"): al principio de la frase va en letras. Si no está en la lista, en números
const EN_LETRAS = ["Ninguna", "Una", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho", "Nueve", "Diez", "Once", "Doce", "Trece", "Catorce", "Quince"];

// Ancho de una familia con n cuadros: 78 cada uno y 6 entre ellos
const anchoFamilia = (n) => n * MARCOS_9.ancho + (n - 1) * (MARCOS_9.paso - MARCOS_9.ancho);


// Posición de cada familia: [x, top] en el orden de HERMANAS
function posicionesFamilias() {
  const posiciones = [];
  FILAS_9.forEach((fila, f) => {
    const familias = HERMANAS.slice(fila.desde, FILAS_9[f + 1]?.desde ?? HERMANAS.length);
    if (fila.x) {
      fila.x.forEach((x) => posiciones.push([x, fila.top]));
      return;
    }
    const anchos = familias.map((h) => anchoFamilia(h.enLaSeleccion.length + h.noAparecen.length));
    const hueco = (BORDES_9.derecha - BORDES_9.izquierda - d3.sum(anchos)) / (familias.length - 1);
    let x = BORDES_9.izquierda;
    anchos.forEach((ancho) => {
      posiciones.push([x, fila.top]);
      x += ancho + hueco;
    });
  });
  return posiciones;
}


Promise.all([cargar("pintoras"), cargar("imagenes", "img"), cargar("hipotesis")])
  .then(([{ pintoras }, { imagenes }, { h2 }]) => {
    const escena = document.querySelector("#escena-9");
    const pintoraDe = new Map(pintoras.map((p) => [p.nombre, p]));
    const imagenDe = new Map(imagenes.map((i) => [i.pintora, i.archivo]));

    // Compruebo que las pintoras de la tabla son las que tienen una hermana artista en data/pintoras.json
    const conHermana = pintoras.filter((p) => p.relaciones.includes("hermana")).map((p) => p.nombre).sort();
    const enLaTabla = HERMANAS.flatMap((h) => h.enLaSeleccion.map((s) => s.nombre)).sort();
    if (JSON.stringify(conHermana) !== JSON.stringify(enLaTabla)) console.warn("Las pintoras de js/nombres_hermanas.js no coinciden con las que tienen una hermana artista");

    // Cifras de la entrada: cuántas pintoras tienen una hermana artista (hipotesis.json) y cuántas hermanas no aparecen
    const cuantas = h2.relaciones_pintoras.hermana;
    document.querySelector("#con-hermanas-9").textContent = EN_LETRAS[cuantas] ?? cuantas;
    document.querySelector("#vacias-9").textContent = d3.sum(HERMANAS, (h) => h.noAparecen.length);

    const cuadros = [], vacios = [];
    const posiciones = posicionesFamilias();
    HERMANAS.forEach((h, k) => {
      const siglo = pintoraDe.get(h.enLaSeleccion[0].nombre).siglo;
      const integrantes = [...h.enLaSeleccion.map((s) => ({ ...s, pintora: pintoraDe.get(s.nombre) })), ...h.noAparecen];
      const ancho = anchoFamilia(integrantes.length);

      // Cada familia es un grupo con su título (siglo y apellido)
      const titulo = crearHtml("h3", "titulo-familia-9", crearHtml("span", "siglo-familia-9", `Siglo ${ROMANOS[siglo]}`), h.familia);
      titulo.id = `familia-9-${k + 1}`;
      const familia = crearHtml("div", "familia-9", titulo);
      familia.setAttribute("role", "group");
      familia.setAttribute("aria-labelledby", titulo.id);
      [familia.style.left, familia.style.top] = posiciones[k].map((v) => `${v}px`);
      familia.style.setProperty("--ancho-familia", `${ancho}px`);

      integrantes.forEach((integrante, j) => {
        // La pintora de la selección es un botón (abre su ficha); la hermana que no aparece, una imagen que se
        // alcanza con el teclado para leer su nombre. El nombre completo: el de pintoras.json o, para las hermanas,
        // el que lleva el apellido (completo)
        const esPintora = Boolean(integrante.pintora);
        const nombreCompleto = integrante.completo ?? integrante.nombre;
        const marco = crearHtml(esPintora ? "button" : "div", esPintora ? "marco-9 cuadro-9" : "marco-9 vacio-9",
          crearHtml("span", "lienzo-9"), crearHtml("span", "rotulo-9", integrante.corto), crearHtml("span", "nombre-completo-9", nombreCompleto));
        marco.style.left = `${j * MARCOS_9.paso}px`;
        marco.style.top = `${MARCOS_9.bajoTitulo}px`;
        if (esPintora) {
          marco.type = "button";
          const archivo = imagenDe.get(integrante.pintora.id);
          if (archivo) marco.querySelector(".lienzo-9").style.backgroundImage = `url("img/${archivo}")`;
          marco.setAttribute("aria-label", `${integrante.nombre}. Ver su ficha en la escena 6`);
          marco.addEventListener("click", () => verFicha(integrante.pintora.id));
          cuadros.push(marco);
        } else {
          marco.tabIndex = 0;
          marco.setAttribute("role", "img");
          marco.setAttribute("aria-label", `${nombreCompleto}: no aparece en esta selección`);
          vacios.push(marco);
        }

        // Al elegirlo (ratón, clic o teclado), los rótulos de la familia se ocultan y aparece el nombre completo
        // centrado debajo del marco, sin salirse de su familia (si no cabe en una línea, va en dos)
        const completo = marco.querySelector(".nombre-completo-9");
        const elegir = () => {
          escena.querySelectorAll(".marco-9.elegido").forEach((otro) => otro.classList.remove("elegido"));
          escena.querySelectorAll(".familia-9.con-eleccion").forEach((otra) => otra.classList.remove("con-eleccion"));
          familia.classList.add("con-eleccion");
          marco.classList.add("elegido");
          const desde = -j * MARCOS_9.paso;   // Borde izquierdo de la familia, medido desde este marco
          const izquierda = MARCOS_9.ancho / 2 - completo.offsetWidth / 2;
          completo.style.left = `${Math.min(Math.max(izquierda, desde), desde + ancho - completo.offsetWidth).toFixed(1)}px`;
        };
        const soltar = () => {
          familia.classList.remove("con-eleccion");
          marco.classList.remove("elegido");
        };
        for (const evento of ["mouseenter", "focus", "click"]) marco.addEventListener(evento, elegir);
        for (const evento of ["mouseleave", "blur"]) marco.addEventListener(evento, soltar);
        familia.append(marco);
      });
      document.querySelector("#familias-9").append(familia);
    });

    // Al entrar en la escena aparecen primero los cuadros, de a uno, y después los marcos vacíos.
    // Sin animación si se pidió reducir el movimiento
    let animaciones = [];
    escena.addEventListener("escena-visible", () => {
      if (movimientoReducido.matches) return;
      animaciones.forEach((a) => a.finish());
      const aparecer = [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }];
      const despuesDeLosCuadros = (cuadros.length - 1) * ENTRE_CUADROS_9 + APARECER_9;
      animaciones = [
        ...cuadros.map((c, i) => c.animate(aparecer, { duration: APARECER_9, delay: i * ENTRE_CUADROS_9, easing: "ease-out", fill: "backwards" })),
        ...vacios.map((v, i) => v.animate(aparecer, { duration: APARECER_9, delay: despuesDeLosCuadros + i * ENTRE_MARCOS_9, easing: "ease-out", fill: "backwards" })),
      ];
    });
  })
  .catch((error) => console.error(error));
