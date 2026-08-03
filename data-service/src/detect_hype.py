import json
from collections import defaultdict

def load_analyzed_comments(filename="data/comments_analyzed.json"):
    with open(filename, "r") as f:
        return json.load(f)

def group_by_over(comments):
    """Group comments by which over they occurred in"""
    grouped = defaultdict(list)
    for c in comments:
        grouped[c["over"]].append(c)
    return grouped

def calculate_hype_score(comments_in_over):
    """Average the absolute sentiment intensity - big reactions (positive or negative) both count as hype"""
    scores = [abs(c["sentiment_score"]) for c in comments_in_over]
    return sum(scores) / len(scores)

def detect_hype_moments(threshold=0.7):
    comments = load_analyzed_comments()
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
    moments = detect_hype_moments()
    print(f"Found {len(moments)} hype moments (threshold >= 0.7):\n")
    for m in moments:
        print(f"Over {m['over']} | Hype Score: {m['hype_score']} | {m['comment_count']} comments")
        for sample in m['sample_comments']:
            print(f"    \"{sample}\"")
        print()

    with open("data/hype_moments.json", "w") as f:
        json.dump(moments, f, indent=2)
    print("Saved to data/hype_moments.json")