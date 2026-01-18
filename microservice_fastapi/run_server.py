#!/usr/bin/env python
import subprocess
import sys
import os

if __name__ == "__main__":
    # Change to the microservice directory
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)

    # Run uvicorn as a module
    cmd = [sys.executable, "-m", "uvicorn", "main:app", "--host", "localhost", "--port", "8001", "--reload"]
    subprocess.run(cmd)
