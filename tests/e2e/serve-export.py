from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class ExportServer(ThreadingHTTPServer):
    # Parallel browsers can open several connections per page.
    request_queue_size = 64


class ExportHandler(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        if code != HTTPStatus.NOT_FOUND:
            return super().send_error(code, message, explain)

        body = (Path(self.directory) / "404.html").read_bytes()
        self.log_error("code %d, message %s", code, message)
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)


if __name__ == "__main__":
    handler = partial(ExportHandler, directory="out")
    with ExportServer(("127.0.0.1", 4173), handler) as server:
        server.serve_forever()
