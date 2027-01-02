// Escena 4: el embudo horizontal con la lupa.
// El alto de cada paso sale de resumen.json, en escala logarítmica desde 1.000:
//   alto = 264 x (log10(cifra) - 3) / (log10(cifra del primer paso) - 3)
// El contorno es una curva suave (d3.curveMonotoneX) que pasa por esos altos. Después de los 2.002 autores
// se afina hasta la punta, solo como dibujo. En la punta van las pintoras en miniatura y la lupa las amplía.

const EJE_Y = 430;          // Línea central del embudo
const ALTO_MAXIMO = 264;    // Alto del primer paso (4.540.983 registros)

// x por donde pasa el contorno en cada paso: 72 y 150 para el primero (tramo recto),
// 264 para el segundo y la x de su rótulo para el resto
const X_CONTORNO = [[72, 150], [264], [470], [600], [730], [860], [1000]];
const PUNTA = { x: 1046, alto: 9 };  // Final del embudo, solo como dibujo

// Rótulos: x de cada uno y su texto en dos líneas. La cifra sale de resumen.json
const X_ROTULOS = [150, 300, 470, 600, 730, 860, 1000, 1140];
const LINEAS_ROTULOS = [["registros", "de arte"], ["en instituciones", "europeas"], ["son", "pinturas"], ["tienen", "fecha"],
  ["son de", "1400 a 1874"], ["dicen quién", "las pintó"], ["personas", "las pintaron"], ["son", "pintoras"]];

const MINIATURA = { x: 1054, y: 430, radio: 0.8 };            // Las pintoras en la punta
const LUPA = { x: 1140, y: 430, radio: 60, borde: 7 };
const AUMENTO = 10;                                            // La lupa amplía 10 veces
const RADIO_EN_LUPA = 5.8;
const ANGULO_DORADO = Math.PI * (3 - Math.sqrt(5));            // 137,5°: reparte los puntos en espiral, como un girasol


// Busco la y del borde de arriba del embudo en una x dada. La x crece a lo largo de la curva,
// así que voy partiendo la longitud por la mitad hasta dar con esa x
function arribaDelContorno(curvaDeArriba, x) {
  let desde = 0, hasta = curvaDeArriba.getTotalLength();
  for (let i = 0; i < 30; i++) {
    const medio = (desde + hasta) / 2;
    if (curvaDeArriba.getPointAtLength(medio).x < x) desde = medio;
    else hasta = medio;
  }
  return curvaDeArriba.getPointAtLength(desde).y;
}


// Animación de entrada: el telón se corre hacia la derecha y el embudo aparece de izquierda a derecha;
// al final se abre la lupa. Dura 1,7 s y no se hace si la persona pidió reducir el movimiento
function animarEntrada() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const telon = document.querySelector(".telon-embudo"), lupa = document.querySelector("#lupa");
  [telon, lupa].forEach((elemento) => elemento.getAnimations().forEach((animacion) => animacion.cancel()));
  telon.style.display = "block";
  // fill "both": antes de empezar el telón tapa el embudo y, al terminar, se queda corrido (no vuelve a taparlo)
  telon.animate([{ transform: "translateX(0)" }, { transform: "translateX(1170px)" }],
    { duration: 1000, delay: 300, easing: "ease-in-out", fill: "both" })
    .finished.then(() => { telon.style.display = "none"; }, () => {});
  lupa.animate([{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
    { duration: 400, delay: 1300, easing: "ease-out", fill: "backwards" });
}


cargar("resumen")
  .then(({ embudo }) => {
    const svg = document.querySelector("#embudo");

    // Alto de cada paso en escala logarítmica desde 1.000
    const alto = (cifra) => ALTO_MAXIMO * (Math.log10(cifra) - 3) / (Math.log10(embudo[0].valor) - 3);
    const puntos = [];
    X_CONTORNO.forEach((xs, paso) => xs.forEach((x) => puntos.push([x, alto(embudo[paso].valor)])));
    puntos.push([PUNTA.x, PUNTA.alto]);

    // Contorno: una curva suave que pasa por esos altos, arriba y abajo del eje
    const area = d3.area().x((p) => p[0]).y0((p) => EJE_Y + p[1] / 2).y1((p) => EJE_Y - p[1] / 2).curve(d3.curveMonotoneX);
    document.querySelector("#contorno-embudo").setAttribute("d", area(puntos));
    document.querySelector("#contorno-recorte").setAttribute("d", area(puntos));

    // Solo el borde de arriba, para saber hasta dónde baja cada línea guía (no se ve)
    const borde = d3.line().x((p) => p[0]).y((p) => EJE_Y - p[1] / 2).curve(d3.curveMonotoneX);
    const curvaDeArriba = crearSvg("path", { d: borde(puntos) }, svg.querySelector("defs"));

    // Rótulos: la cifra, el texto en dos líneas y la línea guía, que baja hasta 6 px por encima del embudo
    // (en las pintoras, hasta la lupa). La cifra de las pintoras va en amarillo
    const rotulos = svg.querySelector("#rotulos-embudo");
    embudo.forEach((paso, i) => {
      const x = X_ROTULOS[i], esPintoras = i === embudo.length - 1;
      const cifra = crearSvg("text", { x, y: 222, "text-anchor": "middle", class: esPintoras ? "rotulo-cifra pintoras" : "rotulo-cifra" }, rotulos);
      cifra.textContent = formatoNumero(paso.valor);
      LINEAS_ROTULOS[i].forEach((linea, j) => {
        crearSvg("text", { x, y: 245 + 19 * j, "text-anchor": "middle", class: "rotulo-texto" }, rotulos).textContent = linea;
      });
      const fin = esPintoras ? LUPA.y - LUPA.radio - LUPA.borde / 2 - 5.5 : arribaDelContorno(curvaDeArriba, x) - 6;
      crearSvg("path", { d: `M${x} 276V${fin.toFixed(1)}`, class: "linea-guia" }, rotulos);
    });

    // Las pintoras: en espiral en la punta y, 10 veces más grandes, en la misma posición dentro de la lupa.
    // La cantidad sale de los datos (último paso del embudo)
    const punta = svg.querySelector("#pintoras-punta"), enLupa = svg.querySelector("#pintoras-lupa");
    const cuantas = embudo[embudo.length - 1].valor;
    for (let i = 0; i < cuantas; i++) {
      const distancia = 0.877 * Math.sqrt(i + 0.5), angulo = i * ANGULO_DORADO;
      const dx = distancia * Math.cos(angulo), dy = distancia * Math.sin(angulo);
      crearSvg("circle", { cx: (MINIATURA.x + dx).toFixed(2), cy: (MINIATURA.y + dy).toFixed(2), r: MINIATURA.radio, class: "punto-pintora" }, punta);
      crearSvg("circle", { cx: (LUPA.x + dx * AUMENTO).toFixed(1), cy: (LUPA.y + dy * AUMENTO).toFixed(1), r: RADIO_EN_LUPA, class: "punto-pintora" }, enLupa);
    }

    // Versión en texto para lectores de pantalla: los ocho pasos, con la cifra de los datos
    document.querySelector("#embudo-texto").replaceChildren(...embudo.map((paso, i) => {
      const elemento = document.createElement("li");
      elemento.textContent = `${formatoNumero(paso.valor)} ${LINEAS_ROTULOS[i].join(" ")}`;
      return elemento;
    }));

    // Animación al entrar en la escena (y ahora mismo, si la página se abrió en ella)
    const escena = document.querySelector("#escena-4");
    escena.addEventListener("escena-visible", animarEntrada);
    if (!escena.inert) animarEntrada();
  })
  .catch((error) => console.error(error));
