from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

from generator import ContentGenerator
from database import init_db, save_content, get_all_content, get_content_by_id, delete_content

app = FastAPI(title="AI Content Dashboard API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

generator = ContentGenerator()
init_db()


class GenerateInput(BaseModel):
    topic: str
    tone: Optional[str] = "professional"
    length: Optional[str] = "medium"  # short | medium | long
    generate_image: Optional[bool] = True


@app.get("/")
def root():
    return {"status": "ok", "message": "AI Content Dashboard API is running"}


@app.post("/content/generate")
def generate(body: GenerateInput):
    """Generate blog post + image using OpenAI GPT-4o and DALL-E 3."""
    try:
        result = generator.generate(
            topic=body.topic,
            tone=body.tone,
            length=body.length,
            generate_image=body.generate_image,
        )
        saved = save_content(result)
        return saved
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/content")
def list_content():
    """Return all generated content."""
    try:
        return {"items": get_all_content()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/content/{content_id}")
def get_content(content_id: str):
    """Get a single content item."""
    item = get_content_by_id(content_id)
    if not item:
        raise HTTPException(status_code=404, detail="Content not found")
    return item


@app.delete("/content/{content_id}")
def remove_content(content_id: str):
    """Delete a content item."""
    try:
        delete_content(content_id)
        return {"message": f"Content {content_id} deleted"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/stats")
def get_stats():
    """Dashboard stats."""
    try:
        items = get_all_content()
        tones = {}
        for item in items:
            t = item.get("tone", "unknown")
            tones[t] = tones.get(t, 0) + 1
        return {
            "total": len(items),
            "with_image": sum(1 for i in items if i.get("image_url")),
            "tones": tones,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
