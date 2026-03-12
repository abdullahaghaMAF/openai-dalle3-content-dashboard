# AI Content Dashboard

Generate full blog posts with matching AI cover images using **GPT-4o** and **DALL-E 3**, stored in **Supabase** and displayed in a **Next.js** gallery.

## Features
- GPT-4o generates title, full article, meta description, tags, and read time
- DALL-E 3 generates a matching cover image (1792x1024)
- Supabase cloud database — no local DB setup needed
- Tone selector (professional, casual, persuasive, educational, inspirational)
- Length selector (short / medium / long)
- Article gallery with image cards and modal reader

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Backend | FastAPI + Python |
| Text Generation | OpenAI GPT-4o (JSON mode) |
| Image Generation | OpenAI DALL-E 3 |
| Database | Supabase (PostgreSQL as a service) |
| Frontend | Next.js + Tailwind CSS |

## Supabase Setup
Create a table called `content` in your Supabase project with these columns:
```sql
create table content (
  id uuid primary key,
  topic text,
  tone text,
  length text,
  title text,
  meta_description text,
  body text,
  tags text[],
  read_time_minutes int,
  image_url text,
  image_prompt text,
  created_at timestamptz default now()
);
```

## Setup

### Backend
```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # add your keys
python -m uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install axios
# Copy index.js to pages/index.js
npm run dev
```
