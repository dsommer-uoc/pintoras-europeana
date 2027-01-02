// Escena 10: cierre. La puerta de la escena 3, abierta del todo, y un punto
// amarillo por pintora que sale de ella (data/pintoras.json, en el mismo orden que la escena 6). Cada punto es un botón:
// al elegirlo aparece el nombre de la pintora y con un clic se abre su ficha en la escena 6. Al entrar en la escena,
// la puerta se abre y los puntos salen de a uno. Sin animación si se pidió reducir el movimiento.

// Puntos en dos filas: la segunda, 15 px corrida y 34 px más abajo
const PUNTOS_CIERRE = { x0: 376, y0: 638, paso: 30, corrimientoFila: 15, altoFila: 34, radio: 9, radioElegido: 11 };
const SALIDA_CIERRE = { x: 310, y: 655 };   // Los puntos salen desde aquí, dentro de la puerta
// El nombre de la elegida va centrado sobre su punto, entre la puerta (346 px) y el panel de la derecha (800 px)
const NOMBRE_CIERRE = { desde: 360, hasta: 784 };
// La hoja cerrada tapa el vano; abierta, gira sobre las bisagras (el último paso es la misma transformación del CSS).
// Imito un giro de 0 a 107°: el ancho es el coseno del ángulo y el borde de afuera baja hasta 22 px por el seno.
// Con dos pasos intermedios (45° y 80°) ese borde solo baja; con dos pasos subiría a mitad de camino
const HOJA_GIRANDO = [
  { offset: 0, transform: "skewY(0deg) scaleX(1)" },
  { offset: 45 / 107, transform: "skewY(5.91deg) scaleX(0.7071)" },
  { offset: 80 / 107, transform: "skewY(30.44deg) scaleX(0.1736)" },
  { offset: 1, transform: "skewY(-18.72deg) scaleX(-0.29245)" },
];
// El pomo acompaña a la hoja en los mismos pasos: cerrado está en (299,8; 532,4) y abierto en (70; 550)
const POMO_GIRANDO = [
  { offset: 0, transform: "translate(229.8px, -17.6px)" },
  { offset: 45 / 107, transform: "translate(177.7px, -4.6px)" },
  { offset: 80 / 107, transform: "translate(82.9px, 0.5px)" },
  { offset: 1, transform: "translate(0px, 0px)" },
];
const DURACION_PUERTA = 700, DURACION_PUNTO = 450, ENTRE_PUNTOS = 40;


Promise.all([cargar("pintoras"), cargar("hipotesis")])
  .then(([{ pintoras }, { h2 }]) => {
    const escena = document.querySelector("#escena-10");
    const grupo = document.querySelector("#puntos-cierre");
    const botones = document.querySelector("#puntos-10");
    const nombre = document.querySelector("#nombre-punto-10");

    // Cifras del segundo párrafo: la revisión manual (22 de 26, el 85 %)
    document.querySelector("#con-familia-10").textContent = h2.revision_manual.si;
    document.querySelector("#porcentaje-familia-10").textContent = Math.round(h2.revision_manual.pct);
    botones.setAttribute("aria-label", `Las ${pintoras.length} pintoras, de la primera a la última`);

    // Un punto por pintora: la mitad (redondeando hacia arriba) en la primera fila y el resto en la segunda.
    // Encima de cada punto, un botón redondo para el ratón y el teclado
    const enPrimeraFila = Math.ceil(pintoras.length / 2);
    const puntos = pintoras.map((pintora, i) => {
      const fila = i < enPrimeraFila ? 0 : 1;
      const lugar = fila === 0 ? i : i - enPrimeraFila;
      const cx = PUNTOS_CIERRE.x0 + fila * PUNTOS_CIERRE.corrimientoFila + lugar * PUNTOS_CIERRE.paso;
      const cy = PUNTOS_CIERRE.y0 + fila * PUNTOS_CIERRE.altoFila;
      const punto = crearSvg("circle", { cx, cy, r: PUNTOS_CIERRE.radio, class: "punto-cierre" }, grupo);

      const boton = crearHtml("button", "boton-punto-10");
      boton.type = "button";
      boton.dataset.id = pintora.id;
      boton.style.left = `${cx}px`;
      boton.style.top = `${cy}px`;
      boton.setAttribute("aria-label", `${pintora.nombre}. Ver su ficha en la escena 6`);

      // Al elegirlo: el punto crece con un borde claro y su nombre aparece arriba, sin salirse del espacio libre
      const elegir = () => {
        puntos.forEach((otro) => {
          otro.classList.toggle("elegido", otro === punto);
          otro.setAttribute("r", otro === punto ? PUNTOS_CIERRE.radioElegido : PUNTOS_CIERRE.radio);
        });
        nombre.textContent = pintora.nombre_corto;
        const izquierda = cx - nombre.offsetWidth / 2;
        nombre.style.left = `${Math.min(Math.max(izquierda, NOMBRE_CIERRE.desde), NOMBRE_CIERRE.hasta - nombre.offsetWidth).toFixed(1)}px`;
      };
      const soltar = () => {
        punto.classList.remove("elegido");
        punto.setAttribute("r", PUNTOS_CIERRE.radio);
        nombre.textContent = "";
      };
      for (const evento of ["mouseenter", "focus"]) boton.addEventListener(evento, elegir);
      for (const evento of ["mouseleave", "blur"]) boton.addEventListener(evento, soltar);
      boton.addEventListener("click", () => verFicha(pintora.id));
      botones.append(boton);
      return punto;
    });
    // Salen primero los que llegan más lejos, como una fila que avanza
    const ordenDeSalida = [...puntos].sort((a, b) => Number(b.getAttribute("cx")) - Number(a.getAttribute("cx")));

    let animaciones = [];
    escena.addEventListener("escena-visible", () => {
      if (movimientoReducido.matches) return;
      animaciones.forEach((a) => a.finish());
      const tiempoPuerta = { duration: DURACION_PUERTA, easing: "ease-in-out", fill: "backwards" };
      animaciones = [
        document.querySelector("#hoja-cierre").animate(HOJA_GIRANDO, tiempoPuerta),
        document.querySelector("#pomo-cierre").animate(POMO_GIRANDO, tiempoPuerta),
        document.querySelector("#suelo-luz-cierre").animate([{ opacity: 0 }, { opacity: 0.22 }], tiempoPuerta),
        ...ordenDeSalida.map((punto, orden) => {
          const dx = SALIDA_CIERRE.x - Number(punto.getAttribute("cx")), dy = SALIDA_CIERRE.y - Number(punto.getAttribute("cy"));
          return punto.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }, { transform: "translate(0px, 0px)", opacity: 1 }],
            { duration: DURACION_PUNTO, delay: DURACION_PUERTA + orden * ENTRE_PUNTOS, easing: "ease-out", fill: "backwards" });
        }),
      ];
    });
  })
  .catch((error) => console.error(error));
