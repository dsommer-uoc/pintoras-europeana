"""Servidor local para ver la web (carpeta docs/) sin que el navegador use copias viejas de los archivos.

Uso, desde la carpeta del repositorio:  python servidor_local.py
Después, abre http://localhost:8000 en el navegador. Para pararlo, Ctrl + C.
"""
import functools
import http.server
from pathlib import Path

CARPETA_WEB = Path(__file__).resolve().parent / "docs"
PUERTO = 8000


class SinCache(http.server.SimpleHTTPRequestHandler):
    # Le digo al navegador que no guarde copias, así cada recarga muestra los archivos actuales
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    manejador = functools.partial(SinCache, directory=str(CARPETA_WEB))
    # Solo escucho en esta computadora (127.0.0.1), no en la red
    with http.server.ThreadingHTTPServer(("127.0.0.1", PUERTO), manejador) as servidor:
        print(f"Web en http://localhost:{PUERTO} (Ctrl + C para parar)")
        try:
            servidor.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor parado")
