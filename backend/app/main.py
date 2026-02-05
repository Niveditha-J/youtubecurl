from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from backend.app.api import shorten

app = FastAPI(title="Busmine — URL Shortener")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(shorten.router, prefix="/api", tags=["shorten"])

@app.get('/')
def read_root():
    return {"message": "Busmine URL Shortener API"}

@app.get('/r/{code}')
def redirect_short(code: str):
    """Redirect from shortened URL to original."""
    url = shorten.get_original_url(code)
    if url:
        return RedirectResponse(url=url)
    return {"error": "Short code not found"}
