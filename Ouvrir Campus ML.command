#!/bin/sh
cd "$(dirname "$0")/classroom/dist" || exit 1
exec python3 - <<'PY'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import webbrowser

from urllib.request import urlopen
from urllib.error import URLError

url = "http://127.0.0.1:8472"
try:
    server = ThreadingHTTPServer(("127.0.0.1", 8472), SimpleHTTPRequestHandler)
except OSError:
    try:
        with urlopen(url + "/index.html", timeout=1) as response:
            if b'name="application-name" content="Campus ML"' in response.read(4096):
                webbrowser.open(url)
                raise SystemExit(0)
    except (OSError, URLError):
        pass
    raise SystemExit("Le port 8472 est occupé. Ferme le service qui l’utilise ou choisis un autre port avec la commande du README.")

with server:
    print(f"Campus ML est ouvert sur {url}. Appuie sur Ctrl+C pour fermer.", flush=True)
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
PY
