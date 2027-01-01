import http.server,sys,functools
# never let a browser keep old copies: every refresh shows the newest design
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1',8771),functools.partial(H,directory=sys.argv[1])).serve_forever()
