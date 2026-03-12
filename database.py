import os
import uuid
import requests

def _headers():
    key = os.getenv("SUPABASE_KEY")
    return {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }

def _url(path=""):
    base = os.getenv("SUPABASE_URL").rstrip("/")
    return f"{base}/rest/v1/content{path}"


def init_db():
    """Verify Supabase connection on startup."""
    try:
        res = requests.get(_url(), headers=_headers(), params={"limit": 1})
        if res.status_code in (200, 206):
            print("✅ Supabase connected")
        else:
            print(f"⚠️  Supabase error: {res.status_code} {res.text}")
    except Exception as e:
        print(f"⚠️  Supabase connection failed: {e}")


def save_content(data: dict) -> dict:
    record = {
        "id": str(uuid.uuid4()),
        "topic": data.get("topic"),
        "tone": data.get("tone"),
        "length": data.get("length"),
        "title": data.get("title"),
        "meta_description": data.get("meta_description"),
        "body": data.get("body"),
        "tags": data.get("tags", []),
        "read_time_minutes": data.get("read_time_minutes"),
        "image_url": data.get("image_url"),
        "image_prompt": data.get("image_prompt"),
    }
    res = requests.post(_url(), json=record, headers=_headers())
    res.raise_for_status()
    return res.json()[0] if isinstance(res.json(), list) else record


def get_all_content() -> list:
    res = requests.get(
        _url(),
        headers=_headers(),
        params={"order": "created_at.desc", "limit": 100},
    )
    res.raise_for_status()
    return res.json() or []


def get_content_by_id(content_id: str) -> dict:
    res = requests.get(
        _url(),
        headers=_headers(),
        params={"id": f"eq.{content_id}", "limit": 1},
    )
    res.raise_for_status()
    data = res.json()
    return data[0] if data else None


def delete_content(content_id: str):
    res = requests.delete(
        _url(),
        headers=_headers(),
        params={"id": f"eq.{content_id}"},
    )
    res.raise_for_status()