from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional
from model.recommender import recommend
from services.cache import get_cache, set_cache
from services.job_api import fetch_jobs
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow all (for development)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserInput(BaseModel):
    fields: List[str]
    strengths: List[str]
    priority: Optional[str]
    environment: Optional[str]
    risk: Optional[str]
    vision: str


@app.get("/")
def home():
    return {"status": "Career AI FAANG System Running 🚀"}


@app.post("/recommend")
def get_recommendation(user: UserInput):
    key = str(user.dict())

    cached = get_cache(key)
    if cached:
        return cached

    careers = recommend(user.dict())
    jobs = []

    response = {
        "careers": careers,
        "jobs": jobs
    }

    set_cache(key, response)

    return response