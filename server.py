#!/usr/bin/env python3
import http.server
import socketserver
import os

# Change to the directory where the script is located
os.chdir(os.path.dirname(os.path.abspath(__file__)))

PORT = 8000

Handler = http.server.SimpleHTTPRequestHandler

# Add support for .ico files
Handler.extensions_map.update({
    '.ico': 'image/x-icon',
})

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"SocialMediaDL server is running at http://localhost:{PORT}/")
    print("Press Ctrl+C to stop the server")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")