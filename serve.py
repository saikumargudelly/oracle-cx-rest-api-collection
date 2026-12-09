#!/usr/bin/env python3
"""Cross-platform background local launcher for the Oracle CX Sales & B2B Service API Workbench."""

import importlib
import os
import socket
import subprocess
import sys
import time
import webbrowser


def is_listening(host: str, port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.3)
        return sock.connect_ex((host, port)) == 0


def preflight(repo_dir: str, docs_dir: str, host: str, port: int) -> bool:
    ok = True
    py_ver = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
    if sys.version_info >= (3, 8):
        print(f"[OK] Python Runtime: {py_ver} (>= 3.8)")
    else:
        print(f"[MISSING] Python Runtime: {py_ver} (requires >= 3.8)")
        ok = False

    for mod in ("http.server", "socket", "subprocess", "webbrowser", "json"):
        try:
            importlib.import_module(mod)
            print(f"[OK] Stdlib module: {mod} (0 external packages required)")
        except ImportError:
            print(f"[MISSING] Stdlib module: {mod}")
            ok = False

    bundle_files = [
        os.path.join(docs_dir, "index.html"),
        os.path.join(docs_dir, "app.js"),
        os.path.join(docs_dir, "styles.css"),
        os.path.join(docs_dir, "cx-collection.json"),
    ]
    for path in bundle_files:
        if os.path.isfile(path) and os.path.getsize(path) > 0:
            print(f"[OK] Bundle file: {os.path.relpath(path, repo_dir)}")
        else:
            print(f"[MISSING] Bundle file: {os.path.relpath(path, repo_dir)}")
            ok = False

    if is_listening(host, port):
        print(f"[OK] Loopback port {host}:{port} already active")
    else:
        print(f"[OK] Loopback port {host}:{port} is free")

    return ok


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    host = "127.0.0.1"
    repo_dir = os.path.dirname(os.path.abspath(__file__))
    docs_dir = os.path.join(repo_dir, "docs")

    if not preflight(repo_dir, docs_dir, host, port):
        sys.exit(1)

    print(f"[READY] Everything is set — launching http://localhost:{port}")

    if not is_listening(host, port):
        cmd = [
            sys.executable,
            "-m",
            "http.server",
            str(port),
            "--bind",
            host,
            "-d",
            docs_dir,
        ]
        kwargs = {
            "stdin": subprocess.DEVNULL,
            "stdout": subprocess.DEVNULL,
            "stderr": subprocess.DEVNULL,
        }
        if os.name == "nt":
            kwargs["creationflags"] = (
                subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP
            )
        else:
            kwargs["start_new_session"] = True

        subprocess.Popen(cmd, **kwargs)

        for _ in range(30):
            if is_listening(host, port):
                break
            time.sleep(0.1)

    webbrowser.open(f"http://localhost:{port}")


if __name__ == "__main__":
    main()
