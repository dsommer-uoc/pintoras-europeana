// Escena 1: completo la cartela del cuadro con los datos de pintoras.json.
// El título va en español (js/titulos.js) y el museo, también en español.

cargar("pintoras")
  .then(({ pintoras }) => {
    const { pintora, obra } = buscarObra(pintoras, "/90402/SK_A_4256");

    // Armo la cartela con nodos y no con innerHTML, así ningún texto de los datos se interpreta como código
    const nombre = document.createElement("strong");
    nombre.textContent = pintora.nombre;
    document.querySelector("#cartela-portada").replaceChildren(
      nombre, `, ${obra.anio}`, document.createElement("br"), `${TITULOS_EN_PANTALLA[pintora.nombre]}. ${obra.museo}`);
  })
  .catch((error) => console.error(error));
