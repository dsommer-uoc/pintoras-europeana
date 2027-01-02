// Escena 9: las siete familias de hermanas artistas.
// Las hermanas que no aparecen no están en el dataset: guardo sus nombres aquí y no toco data/pintoras.json.
// En "enLaSeleccion", "nombre" es el de data/pintoras.json (de ahí salen el siglo y el cuadro); en "noAparecen",
// su nombre, y "completo", el nombre con apellido que aparece al elegir el marco y que oyen los lectores de
// pantalla. "corto" es el rótulo de debajo del cuadro o del marco vacío
const HERMANAS = [
  {
    familia: "Las Anguissola",
    enLaSeleccion: [{ nombre: "Sofonisba Anguissola", corto: "Sofonisba" }],
    noAparecen: [
      { nombre: "Elena", corto: "Elena", completo: "Elena Anguissola" },
      { nombre: "Lucia", corto: "Lucia", completo: "Lucia Anguissola" },
      { nombre: "Europa", corto: "Europa", completo: "Europa Anguissola" },
      { nombre: "Minerva", corto: "Minerva", completo: "Minerva Anguissola" },
      { nombre: "Anna Maria", corto: "Anna Maria", completo: "Anna Maria Anguissola" },
    ],
  },
  {
    familia: "Las Volò",
    enLaSeleccion: [{ nombre: "Margherita Caffi", corto: "Margherita" }, { nombre: "Francesca Vicenzina", corto: "Francesca" }],
    noAparecen: [{ nombre: "Giovanna", corto: "Giovanna", completo: "Giovanna Volò" }],
  },
  {
    familia: "Las Ruysch",
    enLaSeleccion: [{ nombre: "Rachel Ruysch", corto: "Rachel" }],
    noAparecen: [{ nombre: "Anna", corto: "Anna", completo: "Anna Ruysch" }],
  },
  {
    familia: "Las Carriera",
    enLaSeleccion: [{ nombre: "Rosalba Carriera", corto: "Rosalba" }],
    noAparecen: [{ nombre: "Giovanna", corto: "Giovanna", completo: "Giovanna Carriera" }],
  },
  {
    familia: "Las Wassenbergh",
    enLaSeleccion: [{ nombre: "Elisabeth Geertruida Wassenbergh", corto: "Elisabeth" }],
    noAparecen: [{ nombre: "Geertruida Abelia", corto: "Geertruida", completo: "Geertruida Abelia Wassenbergh" }],
  },
  {
    familia: "Las Lisiewski",
    enLaSeleccion: [{ nombre: "Anna Rosina de Gasc", corto: "Anna" }],
    noAparecen: [
      { nombre: "Anna Dorothea Therbusch", corto: "Anna Dorothea", completo: "Anna Dorothea Therbusch" },
      { nombre: "Friederike Julia", corto: "Friederike", completo: "Friederike Julia Lisiewska" },
    ],
  },
  {
    familia: "Las Schwartze",
    enLaSeleccion: [{ nombre: "Thérèse Schwartze", corto: "Thérèse" }],
    noAparecen: [
      { nombre: "Clara Theresia", corto: "Clara Theresia", completo: "Clara Theresia Schwartze" },
      { nombre: "Georgine", corto: "Georgine", completo: "Georgine Schwartze" },
    ],
  },
];
