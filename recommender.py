from model.faiss_index import search

def build_user_text(user):
    return " ".join(
        user.get("fields", []) +
        user.get("strengths", []) +
        [user.get("priority", "")] +
        [user.get("environment", "")] +
        [user.get("risk", "")] +
        [user.get("vision", "")]
    )

def recommend(user):
    query = build_user_text(user)
    results = search(query)

    # Hybrid ranking boost
    for r in results:
        if user.get("priority") == "salary":
            r["score"] += 0.05

        if user.get("risk") == "high" and r["type"] == "nonlinear":
            r["score"] += 0.1

    results.sort(key=lambda x: x["score"], reverse=True)
    return results