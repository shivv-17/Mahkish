from pathlib import Path
from urllib.parse import quote_plus
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(
    title="Nischal & Mahak Wedding Invitation API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def build_maps_url(query: str) -> str:
    return f"https://www.google.com/maps/search/?api=1&query={quote_plus(query)}"


WEDDING_DATA = {
    "couple": {
        "groom": {
            "firstName": "Nischal",
            "fullName": "Nischal Srivastav",
            "relation": "Son of",
            "parents": "Umesh Chandra Srivastav & Suchitra Srivastav",
            "photo": "/assets/images/img_5.jpg",
        },
        "bride": {
            "firstName": "Mahak",
            "fullName": "Mahak Srivastava",
            "relation": "Daughter of",
            "parents": "Ajay Kumar Srivastav & Sandhya Srivastava",
            "photo": "/assets/images/img_3.jpg",
        },
        "heroPhoto": "/assets/images/img_1.jpg",
        "city": "Siddharthnagar",
        "state": "Uttar Pradesh",
        "country": "India",
    },
    "gate": {
        "eyebrow": "TWO HEARTS, ONE FOREVER",
        "subtitle": "A beautiful journey begins with love, laughter, and a lifetime of togetherness.",
        "stamp": "JANUARY 31, 2027 · SIDDHARTHNAGAR, INDIA",
    },
    "hero": {
        "eyebrow": "TOGETHER WITH THEIR FAMILIES",
        "inviteLine": "REQUEST THE PLEASURE OF YOUR COMPANY",
        "dateTimePill": "SUNDAY, JANUARY 31, 2027 · 6:00 PM ONWARDS",
        "targetIso": "2027-01-31T18:00:00+05:30",
    },
    "celebrations": {
        "featured": [
            {
                "id": "mehendi",
                "title": "Mehendi",
                "day": "Friday",
                "date": "January 29, 2027",
                "time": "5:00 PM",
                "venue": "Hometown",
                "city": "Siddharthnagar, Uttar Pradesh",
                "photo": "/assets/images/mehndi.jpg",
                "mapsUrl": build_maps_url("Siddharthnagar, Uttar Pradesh 272207"),
            },
            {
                "id": "haldi",
                "title": "Haldi Ceremony",
                "day": "Saturday",
                "date": "January 30, 2027",
                "time": "11:00 AM",
                "venue": "Hometown",
                "city": "Siddharthnagar, Uttar Pradesh",
                "photo": "/assets/images/haldi.jpg",
                "mapsUrl": build_maps_url("Siddharthnagar, Uttar Pradesh 272207"),
            },
        ],
        "wedding": {
            "id": "wedding",
            "title": "Wedding",
            "day": "Sunday",
            "date": "January 31, 2027",
            "time": "6:00 PM Onwards",
            "venue": "Royal Green's the Party Lawn",
            "address": "Police Line, Jagdishpur Khurd, Siddharthnagar, Uttar Pradesh, 272207",
            "photo": "/assets/images/wedding.jpg",
            "mapsUrl": build_maps_url(
                "Royal Green's the Party Lawn, Police Line, Jagdishpur Khurd, Siddharthnagar, Uttar Pradesh 272207"
            ),
        },
    },
    "memories": [
        {"src": "/assets/images/img_6.jpg", "alt": "Nischal candid evening moment"},
        {"src": "/assets/images/img_7.jpg", "alt": "Nischal and Mahak together on stage"},
        {"src": "/assets/images/img_8.jpg", "alt": "Nischal and Mahak temple visit"},
        {"src": "/assets/images/img_10.jpg", "alt": "Nischal portrait in black sherwani"},
        {"src": "/assets/images/img-9.jpg", "alt": "Mahak twirling in champagne lehenga"},
        {"src": "/assets/images/img_2.jpg", "alt": "Mahak smiling in red striped attire"},
        {"src": "/assets/images/img_11.jpg", "alt": "Mahak in floral pink and maroon ensemble"},
    ],
    "venue": {
        "name": "Royal Green's the Party Lawn",
        "address": "Police Line, Jagdishpur Khurd, Siddharthnagar, Uttar Pradesh, 272207",
        "mapsUrl": build_maps_url(
            "Royal Green's the Party Lawn, Police Line, Jagdishpur Khurd, Siddharthnagar, Uttar Pradesh 272207"
        ),
    },
    "audio": {
        "src": "/assets/audio/song.mp3",
        "title": "Tere Kurmaai Ke Din Aa Gaye",
    },
}


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/invitation")
def get_invitation(to: str = Query(default="Guest", max_length=80)):
    cleaned_guest = " ".join(to.strip().split()) or "Guest"
    return {
        "guestName": cleaned_guest,
        "greeting": f"Dear {cleaned_guest}, your presence would mean the world to us",
        **WEDDING_DATA,
    }


if (FRONTEND_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIR / "assets"), name="assets")
if (FRONTEND_DIR / "css").exists():
    app.mount("/css", StaticFiles(directory=FRONTEND_DIR / "css"), name="css")
if (FRONTEND_DIR / "js").exists():
    app.mount("/js", StaticFiles(directory=FRONTEND_DIR / "js"), name="js")


@app.get("/")
def serve_home():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/{full_path:path}")
def serve_spa_fallback(full_path: str):
    candidate = FRONTEND_DIR / full_path
    if full_path and candidate.exists() and candidate.is_file():
        return FileResponse(candidate)
    return FileResponse(FRONTEND_DIR / "index.html")