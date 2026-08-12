import os
import sys
import json
import time
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-3.5-flash-lite")

def call_gemini_with_retry(prompt, max_retries=5, wait_seconds=15):
    """Calls Gemini, and if we hit the free-tier rate limit, waits and retries automatically."""
    for attempt in range(max_retries):
        try:
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            if "429" in str(e) or "ResourceExhausted" in str(e):
                print(f"  Rate limit hit, waiting {wait_seconds}s before retry ({attempt+1}/{max_retries})...")
                time.sleep(wait_seconds)
            else:
                raise
    raise Exception("Max retries exceeded due to rate limiting.")

def analyze_comment(text):
    prompt = f"""Analyze the sentiment of this cricket fan comment.
Respond with ONLY a JSON object, no other text, in this exact format:
{{"score": <number between -1 and 1>, "emotion": "<one word: excited/heartbroken/angry/neutral/happy/shocked>"}}
Comment: "{text}\""""
    raw = call_gemini_with_retry(prompt)
    raw = raw.replace("```json", "").replace("```", "").strip()
    return json.loads(raw)

def analyze_all_comments(match_id):
    folder = f"data/matches/{match_id}"
    input_file = f"{folder}/comments.json"
    output_file = f"{folder}/comments_analyzed.json"

    with open(input_file, "r") as f:
        comments = json.load(f)

    results = []
    for i, comment in enumerate(comments):
        print(f"Analyzing comment {i+1}/{len(comments)}...")
        try:
            sentiment = analyze_comment(comment["text"])
            comment["sentiment_score"] = sentiment["score"]
            comment["emotion"] = sentiment["emotion"]
        except Exception as e:
            print(f"  Error: {e}")
            comment["sentiment_score"] = 0
            comment["emotion"] = "unknown"
        results.append(comment)
        time.sleep(13)  # stay safely under 5 requests/minute free tier limit

    with open(output_file, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\nSaved {len(results)} analyzed comments to {output_file}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python src\\analyze_sentiment.py <match_id>")
        sys.exit(1)
    match_id = sys.argv[1]
    analyze_all_comments(match_id)
