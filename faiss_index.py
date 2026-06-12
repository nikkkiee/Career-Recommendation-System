import faiss
import json
import numpy as np
from model.embedder import encode

# Load careers safely
try:
    with open("data/careers.json", encoding="utf-8") as f:
        careers = json.load(f)
except Exception as e:
    print("❌ Error loading careers.json:", e)
    careers = []

def build_text(c):
    return " ".join([
        c.get("title", ""),
        c.get("description", ""),
        " ".join(c.get("skills", [])),
        c.get("field", ""),
        c.get("type", "")
    ])

texts = [build_text(c) for c in careers]

# SAFE EMBEDDING
try:
    embeddings = encode(texts)
    embeddings = np.array(embeddings).astype("float32")
except Exception as e:
    print("❌ Embedding error:", e)
    embeddings = np.zeros((len(texts), 384)).astype("float32")

# FAISS index
dimension = embeddings.shape[1]
index = faiss.IndexFlatIP(dimension)
index.add(embeddings)

def search(query, top_k=5):
    try:
        q_vec = encode([query])
        q_vec = np.array(q_vec).astype("float32")

        scores, indices = index.search(q_vec, top_k)

        results = []
        for i, idx in enumerate(indices[0]):
            if idx < len(careers):
                c = careers[idx]
                results.append({
                    "title": c.get("title", "Unknown"),
                    "score": float(scores[0][i]),
                    "field": c.get("field", ""),
                    "type": c.get("type", "")
                })

        return results

    except Exception as e:
        print("❌ Search error:", e)
        return []