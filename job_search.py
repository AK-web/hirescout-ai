import json
from pathlib import Path


def fetch_jobs(keyword):
    path = Path(__file__).with_name("jobs.json")
    with path.open() as file:
        jobs = json.load(file)

    return [job for job in jobs
            if keyword.lower() in
            (job["title"] + " " + job["description"]).lower()]


if __name__ == "__main__":
    print(fetch_jobs("Java"))