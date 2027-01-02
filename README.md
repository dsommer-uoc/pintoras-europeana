# Pintoras en el patrimonio europeo digitalizado (1400-1874)

Visualización web sobre las mujeres entre los autores de pinturas del patrimonio europeo digitalizado, desde el Renacimiento hasta la primera exposición impresionista. Es la práctica final de Visualización de Datos del Máster en Ciencia de Datos de la UOC.

**Autora:** Jessica Sommer Hoffmann.

## Visualización web

- **Dirección pública:** https://dsommer-uoc.github.io/pintoras-europeana/
- **Qué es:** un recorrido horizontal en diez escenas, pensado para una pantalla de computadora con una ventana de al menos 1280 px de ancho.
- **Cómo abrirla en tu computadora:** desde la carpeta del repositorio, ejecuta `python servidor_local.py` y abre http://localhost:8000 en el navegador (Ctrl + C para pararlo). Hace falta un servidor local porque el navegador no deja que una página abierta con doble clic lea los archivos de datos.

## Datos

- **7.977 pinturas** de instituciones europeas publicadas en Europeana, fechadas entre 1400 y 1874.
- **2.002 autores**, de los que **26 son pintoras**.
- **Fuentes:** [Europeana](https://www.europeana.eu), [Wikidata](https://www.wikidata.org), [lobid-gnd](https://lobid.org/gnd) y una revisión manual de las mujeres.

Las tablas completas del dataset están en Zenodo: [`obras`](https://zenodo.org/records/24142160), [`artistas`](https://zenodo.org/records/24142058) y [`obra_artista`](https://zenodo.org/records/24142188).

## Tecnología y estructura

HTML, CSS y JavaScript con [D3](https://d3js.org) 7.9.2, sin paso de compilación. D3 y las tipografías están guardadas en el repositorio, así la web no depende de otros servidores.

```
docs/               la web, que publica GitHub Pages: página, estilos, código, datos, imágenes, D3 y tipografías
servidor_local.py   servidor para ver la web en tu computadora
```

## Licencias

- **Código:** MIT, en el archivo [LICENSE](LICENSE).
- **Dataset**, también los datos de la web (`docs/data/`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Los datos de origen (Europeana, Wikidata y lobid-gnd) tienen licencia CC0 1.0.
- **Imágenes de las obras:** en dominio público. El origen de cada una (fuente, página y licencia) está en `docs/img/imagenes.json`.
- **D3:** licencia ISC (`docs/lib/LICENSE-d3.txt`).
- **Tipografías:** Young Serif e Instrument Sans, con la SIL Open Font License 1.1 (`docs/fuentes/`).

## Referencia

La pregunta que guía la web (escenas 1, 3 y 10) viene del ensayo de Linda Nochlin:

- Nochlin, L. (1971). Why have there been no great women artists? *ARTnews*, *69*(9), 22-39.

## Cómo citar el dataset

> Sommer Hoffmann, J. (2026). *Pintoras en el patrimonio europeo digitalizado (1400-1874): dataset de Europeana enriquecido con Wikidata* (versión 2026-11-11) [Conjunto de datos]. Zenodo.
> - Tabla `obras`: https://zenodo.org/records/24142160
> - Tabla `artistas`: https://zenodo.org/records/24142058
> - Tabla `obra_artista`: https://zenodo.org/records/24142188

Si usas los datos, menciona también a Europeana y a Wikidata como origen.

## Uso de IA

La web se programó con ayuda de Claude Code. Claude también se usó como apoyo para los bocetos y los borradores de los textos. El concepto y las decisiones son de la autora.
