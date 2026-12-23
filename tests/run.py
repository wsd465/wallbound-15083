"""Run the browser and rule checks from an extracted repository. Python 3, Node 24, Chrome."""
import platform
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

root = Path(__file__).resolve().parents[1]
command = [sys.executable, "-m", "http.server", "8173", "--bind", "127.0.0.1"]
print("Python", platform.python_version(), "| HTTP port 8173", flush=True)
server = subprocess.Popen(command, cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    for attempt in range(60):
        if server.poll() is not None:
            raise RuntimeError("HTTP server failed. Check that port 8173 is free.")
        try:
            with opener.open("http://127.0.0.1:8173/README.md", timeout=1) as response:
                if response.read() != (root / "README.md").read_bytes():
                    raise RuntimeError("Different server is listening on port 8173.")
            break
        except OSError:
            time.sleep(0.1)
    else:
        raise RuntimeError("HTTP server startup timeout")
    time.sleep(0.15)
    if server.poll() is not None:
        raise RuntimeError("Port 8173 is occupied. Stop the other server before running.")
    print("node tests/verify.cjs", flush=True)
    subprocess.run(["node", "tests/verify.cjs"], cwd=root, check=True, timeout=120)
finally:
    server.terminate()
    server.wait(timeout=8)
