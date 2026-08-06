import sys
import json
from collections import defaultdict

def load_analyzed_comments(match_id):
    with open(f"data/matches/{match_id}/comments_analyzed.json", "r") as f:
        return json.load(f)

def group_by_over(comments):
    grouped = defaultdict(list)
    for c in comments:
        grouped[c["over"]].append(c)
    return grouped

def calculate_hype_score(comments_in_over):
    scores = [abs(c["sentiment_score"]) for c in comments_in_over]
    return sum(scores) / len(scores)

def detect_hype_moments(match_id, threshold=0.7):
    comments = load_analyzed_comments(match_id)
    grouped = group_by_over(comments)

    hype_moments = []
    for over, comments_in_over in sorted(grouped.items()):
        hype_score = calculate_hype_score(comments_in_over)
        if hype_score >= threshold:
            hype_moments.append({
                "over": over,
                "hype_score": round(hype_score, 2),
                "comment_count": len(comments_in_over),
                "sample_comments": [c["text"] for c in comments_in_over][:2]
            })
    return hype_moments

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python src\\detect_hype.py <match_id>")
        sys.exit(1)
    match_id = sys.argv[1]

    moments = detect_hype_moments(match_id)
    print(f"Found {len(moments)} hype moments (threshold >= 0.7):\n")
    for m in moments:
        print(f"Over {m['over']} | Hype Score: {m['hype_score']} | {m['comment_count']} comments")
        for sample in m['sample_comments']:
            print(f'    "{sample}"')
        print()

    output_file = f"data/matches/{match_id}/hype_moments.json"
    with open(output_file, "w") as f:
        json.dump(moments, f, indent=2)
    print(f"Saved to {output_file}")
