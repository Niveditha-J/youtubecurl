from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import string
import random
import json
import os
from datetime import datetime

router = APIRouter()

DB_FILE = os.path.join(os.path.dirname(__file__), '../../urls.json')

class ShortenRequest(BaseModel):
    url: str

class ShortenResponse(BaseModel):
    short_code: str
    short_url: str
    original_url: str

def load_db():
    """Load URLs from JSON file."""
    if os.path.exists(DB_FILE):
        try:
            with open(DB_FILE, 'r') as f:
                return json.load(f)
        except:
            return {}
    return {}

def save_db(db):
    """Save URLs to JSON file."""
    os.makedirs(os.path.dirname(DB_FILE), exist_ok=True)
    with open(DB_FILE, 'w') as f:
        json.dump(db, f, indent=2)

def generate_short_code(length=6):
    """Generate a random short code."""
    chars = string.ascii_letters + string.digits
    return ''.join(random.choice(chars) for _ in range(length))

def get_original_url(code: str):
    """Retrieve original URL by short code."""
    db = load_db()
    entry = db.get(code)
    if entry:
        # Increment click count
        entry['clicks'] = entry.get('clicks', 0) + 1
        entry['last_accessed'] = datetime.now().isoformat()
        save_db(db)
        return entry['url']
    return None

@router.post('/shorten', response_model=ShortenResponse)
def shorten_url(req: ShortenRequest):
    """Shorten a YouTube URL."""
    url = req.url.strip()
    
    # Validation
    if 'youtube.com' not in url and 'youtu.be' not in url:
        raise HTTPException(status_code=400, detail='Must be a valid YouTube URL')
    
    db = load_db()
    
    # Generate unique short code
    short_code = generate_short_code()
    while short_code in db:
        short_code = generate_short_code()
    
    # Store with metadata
    db[short_code] = {
        'url': url,
        'created': datetime.now().isoformat(),
        'clicks': 0,
        'last_accessed': None
    }
    save_db(db)
    
    return ShortenResponse(
        short_code=short_code,
        short_url=f"http://localhost:8000/r/{short_code}",
        original_url=url
    )

@router.get('/history')
def get_history():
    """Get all shortened URLs with metadata."""
    db = load_db()
    return [
        {
            'code': code,
            'url': entry['url'],
            'created': entry['created'],
            'clicks': entry.get('clicks', 0),
            'last_accessed': entry.get('last_accessed')
        }
        for code, entry in sorted(db.items(), key=lambda x: x[1].get('created', ''), reverse=True)
    ]

@router.delete('/history/{code}')
def delete_url(code: str):
    """Delete a shortened URL from history."""
    db = load_db()
    if code not in db:
        raise HTTPException(status_code=404, detail='Short code not found')
    del db[code]
    save_db(db)
    return {"status": "deleted"}
