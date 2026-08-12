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
    for attempt in range(max_retries):
        try:
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            if "429" in str(e) or "ResourceExhausted" in str(e):
                print(f"Rate limit hit, waiting {wait_seconds}s before retry ({attempt+1}/{max_retries})...")
                time.sleep(wait_seconds)
            else:
                raise
    raise Exception("Max retries exceeded due to rate limiting.")

def load_json(filepath):
    with open(filepath, "r") as f:
        return json.load(f)

def build_prompt(match_data, hype_moments):
    moments_text = "\n".join(
        f"- Over {m['over']}: {m['sample_comments'][0]}" for m in hype_moments
    )

    prompt = f"""You are a sports journalist writing a short, engaging recap of a cricket match.

MATCH FACTS:
Title: {match_data['title']}
Venue: {match_data['venue']}
Date: {match_data['date']}
Result: {match_data['result']}
Player of the Match: {match_data['player_of_match']}
Innings: {match_data['innings'][0]['team']} {match_data['innings'][0]['total']}, {match_data['innings'][1]['team']} {match_data['innings'][1]['total']}

KEY MOMENTS THAT SPARKED THE BIGGEST FAN REACTIONS (from social media sentiment analysis):
{moments_text}

Write a 150-200 word recap of this match in an engaging, sports-journalism style.
Reference the emotional highs and lows the fans experienced based on the key moments above.
Do not just list facts - tell the story of how the match unfolded emotionally."""

    return prompt

def generate_recap(match_id):
    folder = f"data/matches/{match_id}"
    match_data = load_json(f"{folder}/match_data.json")
    hype_moments = load_json(f"{folder}/hype_moments.json")

    prompt = build_prompt(match_data, hype_moments)
    recap = call_gemini_with_retry(prompt)

    output_file = f"{folder}/recap.txt"
    with open(output_file, "w", encoding="utf-8") as f:
        f.write(recap)

    print("=== GENERATED RECAP ===\n")
    print(recap)
    print(f"\n\nSaved to {output_file}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python src\\generate_recap.py <match_id>")
        sys.exit(1)
    generate_recap(sys.argv[1])
