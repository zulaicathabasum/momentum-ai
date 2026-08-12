import os
import sys
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-3.5-flash-lite")

def generate_comments(match_id):
    folder = f"data/matches/{match_id}"
    with open(f"{folder}/match_data.json", "r") as f:
        match = json.load(f)

    moments_text = "\n".join(
        f"- Over {m['over']}: {m['description']}" for m in match["key_moments"]
    )

    prompt = f"""You are simulating realistic social media fan comments for a cricket match.

MATCH: {match['title']}
RESULT: {match['result']}

KEY MOMENTS:
{moments_text}

For EACH key moment above, write 2 short, realistic fan comments (like Reddit/Twitter reactions) for that moment - excited, heartbroken, shocked, etc. Keep them casual, short (under 20 words), emotionally varied.

Respond with ONLY a JSON array, no other text, in this exact format:
[
  {{"over": <over number matching a key moment>, "text": "<comment text>"}}
]"""

    response = model.generate_content(prompt)
    raw = response.text.strip().replace("```json", "").replace("```", "").strip()
    comments = json.loads(raw)

    base_date = match["date"]
    for i, c in enumerate(comments):
        c["timestamp"] = f"{base_date}T{19 + i//10:02d}:{(i*3)%60:02d}:00"

    output_file = f"{folder}/comments.json"
    with open(output_file, "w") as f:
        json.dump(comments, f, indent=2)

    print(f"Generated {len(comments)} comments, saved to {output_file}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python src\\generate_comments.py <match_id>")
        sys.exit(1)
    generate_comments(sys.argv[1])
