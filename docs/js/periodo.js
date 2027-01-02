// Escena 2: nombre y año de cada cuadro, desde pintoras.json.
// El año es el de esa obra y no el de la primera obra de la pintora (en Ruysch, 1716 y no 1706).

cargar("pintoras")
  .then(({ pintoras }) => {
    document.querySelectorAll("#escena-2 [data-obra]").forEach((figura) => {
      const { pintora, obra } = buscarObra(pintoras, figura.dataset.obra);
      figura.querySelector(".nombre-pintora").textContent = pintora.nombre;
      figura.querySelector(".anio-obra").textContent = obra.anio;
    });
  })
  .catch((error) => console.error(error));
