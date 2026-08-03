import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-flash-latest")

def load_json(filename):
    with open(filename, "r") as f:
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

def generate_recap():
    match_data = load_json("data/match_data.json")
    hype_moments = load_json("data/hype_moments.json")

    prompt = build_prompt(match_data, hype_moments)
    response = model.generate_content(prompt)
    recap = response.text.strip()

    with open("data/recap.txt", "w", encoding="utf-8") as f:
        f.write(recap)

    print("=== GENERATED RECAP ===\n")
    print(recap)
    print("\n\nSaved to data/recap.txt")

if __name__ == "__main__":
    generate_recap()