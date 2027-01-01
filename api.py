import json
import re
from datetime import datetime, timedelta, timezone
from urllib.parse import urlsplit
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from groq import Groq, RateLimitError

app = FastAPI(title="HireScout AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"]
)


class SearchRequest(BaseModel):
    profile: str = Field(min_length=1, max_length=2000)
    query: str = Field(min_length=1, max_length=300)


def read_jobs(text):
    decoder = json.JSONDecoder()
    recovered = []

    for i, char in enumerate(text):
        if char != "{":
            continue
        try:
            data, _ = decoder.raw_decode(text[i:])
            if not isinstance(data, dict):
                continue
            if isinstance(data.get("jobs"), list):
                return [j for j in data["jobs"] if isinstance(j, dict)][:5]
            if "title" in data and "company" in data:
                recovered.append(data)
        except ValueError:
            continue

    return recovered[:5]


def safe_url(value):
    if not isinstance(value, str) or any(c.isspace() for c in value):
        return None
    try:
        url = urlsplit(value)
        if url.scheme == "https" and url.hostname and not url.username:
            return value
    except ValueError:
        pass
    return None


def parse_posted(value, now):
    if not isinstance(value, str):
        return None

    value = value.strip().lower()

    if value == "today":
        return now.date()
    if value == "yesterday":
        return (now - timedelta(days=1)).date()

    relative = re.fullmatch(r"(\d+)\s+(minute|hour|day|week)s?\s+ago", value)
    if relative:
        number = int(relative.group(1))
        unit = relative.group(2)
        scale = {"minute": 1, "hour": 60, "day": 1440, "week": 10080}
        minutes = number * scale[unit]
        if minutes >= 14 * 1440:
            return None
        return (now - timedelta(minutes=minutes)).date()

    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError:
        return None


@app.post("/search")
def search_jobs(request: SearchRequest):
    now = datetime.now(timezone.utc)
    cutoff = (now - timedelta(days=14)).date()

    prompt = f"""
    You are HireScout, an AI job discovery assistant.
    Today's date: {now.date().isoformat()}.
    Candidate: {request.profile}
    Job request: {request.query}

    Search public job boards and employer career pages for vacancies
    posted since {cutoff.isoformat()}.

    Return UP TO 5 relevant jobs. One good result is enough.
    Allow partial skill matches. Do not require every skill to match.
    Use focused searches and avoid unrelated pages.
    Do not return expired or older vacancies.

    For posted, copy the source-supported date in YYYY-MM-DD format,
    or the relative age such as '2 days ago' or 'yesterday'.
    Include the actual HTTPS vacancy URL, never a citation marker.
    Never invent a date, job or URL.

    Return compact JSON only, no Markdown or apologies:
    {{"jobs":[{{"title":"","company":"","location":"",
    "experience":"","match":"strong/partial/weak",
    "reason":"","gaps":"","posted":"","url":null}}]}}

    If no jobs are found, return {{"jobs":[]}}.
    Keep reasons and skill gaps very short.
    """

    try:
        response = Groq(timeout=120, max_retries=0).chat.completions.create(
            model="openai/gpt-oss-20b",
            tools=[{"type": "browser_search"}],
            tool_choice="required",
            reasoning_effort="low",
            max_completion_tokens=2000,
            messages=[{"role": "user", "content": prompt}]
        )

        raw = response.choices[0].message.content or ""
        jobs = read_jobs(raw)
        print("Finish reason:", response.choices[0].finish_reason)
        print("Parsed jobs:", len(jobs))

        results = []
        seen = set()

        for job in jobs:
            posted = parse_posted(job.get("posted"), now)
            url = safe_url(job.get("url"))

            if not posted or not (cutoff <= posted <= now.date()):
                continue
            if not url or url in seen:
                continue

            seen.add(url)
            job["url"] = url
            job["posted"] = posted.isoformat()
            results.append(job)

        return {
            "jobs": results,
            "fallback": "" if results else
                "No recent matches with usable dates and links were returned. Try a broader search."
        }

    except RateLimitError as e:
        print("Retry after seconds:", e.response.headers.get("retry-after"))
        raise HTTPException(429, "Free API limit reached. Try later.")
    except Exception as e:
        print("Search error:", type(e).__name__)
        raise HTTPException(502, "Job search failed. Try again.")