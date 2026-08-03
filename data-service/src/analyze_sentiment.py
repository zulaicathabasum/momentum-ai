import os
import json
import time
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-flash-latest")
def analyze_comment(text):
    """Ask Gemini to score a comment's sentiment from -1 (very negative) to 1 (very positive)"""
    prompt = f"""Analyze the sentiment of this cricket fan comment. 
Respond with ONLY a JSON object, no other text, in this exact format:
{{"score": <number between -1 and 1>, "emotion": "<one word: excited/heartbroken/angry/neutral/happy/shocked>"}}

Comment: "{text}\""""

    response = model.generate_content(prompt)
    raw = response.text.strip()
    # Remove markdown code fences if Gemini adds them
    raw = raw.replace("```json", "").replace("```", "").strip()
    return json.loads(raw)

def analyze_all_comments(input_file="data/comments.json", output_file="data/comments_analyzed.json"):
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
        time.sleep(1)  # avoid hitting rate limits

    with open(output_file, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\nSaved {len(results)} analyzed comments to {output_file}")

if __name__ == "__main__":
    analyze_all_comments()