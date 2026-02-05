import sys
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
if os.getcwd() != ROOT:
    os.chdir(ROOT)

from backend.app.main import app
from uvicorn import run

if __name__ == '__main__':
    run("backend.app.main:app", host='127.0.0.1', port=8000, reload=True)
