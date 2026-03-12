import os
import json
from openai import OpenAI

client = OpenAI()

LENGTH_MAP = {
    "short":  "400-600 words",
    "medium": "800-1000 words",
    "long":   "1200-1500 words",
}


class ContentGenerator:

    def generate(self, topic: str, tone: str, length: str, generate_image: bool) -> dict:
        """Generate blog post with GPT-4o and optionally a cover image with DALL-E 3."""
        word_count = LENGTH_MAP.get(length, "800-1000 words")

        # ── Step 1: Generate blog post ──────────────────────────────────────────
        prompt = f"""You are an expert content writer. Write a complete blog post about: "{topic}"

Requirements:
- Tone: {tone}
- Length: {word_count}
- Include a compelling title
- Structure with clear sections (use ## for headings)
- Write a short meta description (max 160 chars)
- Suggest 3-5 relevant tags

Return ONLY valid JSON in this exact format:
{{
  "title": "...",
  "meta_description": "...",
  "body": "...",
  "tags": ["tag1", "tag2", "tag3"],
  "read_time_minutes": 5
}}"""

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
        )

        content = json.loads(response.choices[0].message.content)

        # ── Step 2: Generate cover image ────────────────────────────────────────
        image_url = None
        image_prompt = None

        if generate_image:
            image_prompt = (
                f"A professional, high-quality blog cover image for an article titled: "
                f"'{content['title']}'. "
                f"Clean, modern design, suitable for a tech/business blog. "
                f"No text in the image."
            )
            img_response = client.images.generate(
                model="dall-e-3",
                prompt=image_prompt,
                size="1792x1024",
                quality="standard",
                n=1,
            )
            image_url = img_response.data[0].url

        return {
            "topic": topic,
            "tone": tone,
            "length": length,
            "title": content["title"],
            "meta_description": content.get("meta_description", ""),
            "body": content["body"],
            "tags": content.get("tags", []),
            "read_time_minutes": content.get("read_time_minutes", 5),
            "image_url": image_url,
            "image_prompt": image_prompt,
        }
