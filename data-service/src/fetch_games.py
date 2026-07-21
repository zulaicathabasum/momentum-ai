import requests
import os
import json
from dotenv import load_dotenv

load_dotenv()

RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY")
HOST = "cricbuzz-cricket.p.rapidapi.com"

HEADERS = {
    "X-RapidAPI-Key": RAPIDAPI_KEY,
    "X-RapidAPI-Host": HOST
}

def search_series(query="IPL 2025"):
    """Search for a cricket series by name"""
    url = f"https://{HOST}/series/v1/search"
    params = {"plan": "A", "search": query}
    print("Sending request...")
    response = requests.get(url, headers=HEADERS, params=params, timeout=15)
    print("Status code:", response.status_code)
    print("Raw response:", response.text[:1000])
    response.raise_for_status()
    return response.json()

if __name__ == "__main__":
    result = search_series()
    print(json.dumps(result, indent=2))