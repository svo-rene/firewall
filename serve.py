# Lokaler Entwicklungsserver: wie `python -m http.server`, aber ohne Browser-Cache,
# damit nach jeder Änderung sofort die neuen Dateien geladen werden.
import http.server
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm'}

    def end_headers(self):
        # vendor/ (Pyodide, CodeMirror, Schriften) ändert sich nie – darf im Cache bleiben
        if not self.path.startswith('/vendor/'):
            self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    http.server.ThreadingHTTPServer(('', port), NoCacheHandler).serve_forever()
