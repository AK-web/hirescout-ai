# HireScout AI ✦

An AI-powered job discovery assistant that helps job seekers find relevant opportunities based on their skills, experience and career goals.

Built with React, FastAPI and Groq's browser search capabilities.

## Features

- Live web search for job opportunities
- Personalized skill and experience matching
- Recent job filtering based on reported posting dates
- Match indicators, skill gaps and direct listing links
- Responsive dark UI with smooth animations
- Loading states and API rate-limit handling
- Secure server-side API key configuration

## Architecture

```mermaid
graph LR
    A[React Frontend] --> B[FastAPI Backend]
    B --> C[Groq LLM]
    C --> D[Browser Search]
    D --> C
    C --> B
    B --> E[Date and URL Validation]
    E --> A
```

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, CSS |
| Backend | Python, FastAPI, Uvicorn |
| AI | Groq, GPT-OSS 20B |
| Data source | Built-in browser search |

## Getting Started

### Prerequisites

- Python
- Node.js and npm
- A Groq API key from https://console.groq.com/keys

Developed and tested locally on macOS using Python 3.14 and Node.js 24.

### 1. Start the Backend

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Configure your Groq API key in your terminal. On macOS with zsh:

```bash
read -s "GROQ_API_KEY?Paste your Groq API key: "
export GROQ_API_KEY
```

Run the API server:

```bash
python -m uvicorn api:app --reload --port 8000
```

API documentation: http://127.0.0.1:8000/docs

### 2. Start the Frontend

Open another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173 in your browser.

### 3. Find Jobs

Enter your skills, experience and preferred role or location. HireScout searches public web sources, analyzes the results, and presents relevant job listings with match reasons and links.

## Project Structure

```text
hirescout-ai/
├── api.py              # FastAPI job search endpoint
├── web_search.py       # Standalone live search demo
├── main.py             # Local tool-calling agent demo
├── job_search.py       # Sample dataset search tool
├── jobs.json           # Example job data
├── requirements.txt
├── README.md
└── frontend/           # React application
    ├── public/
    ├── src/
    └── package.json
```

## Security and Limitations

- The Groq API key is stored server-side as an environment variable, never in frontend code.
- AI-generated results and source-reported posting dates should be verified before applying.
- Search availability depends on public web sources and Groq API limits.
- HireScout does not submit job applications automatically.

## Future Enhancements

- Resume upload and parsing
- Search caching and pagination
- Saved jobs and application tracking
- Improved listing verification
- Public deployment with authentication and rate limiting

---

Built by [Anand Kanti](https://github.com/AK-web) as a hands-on AI engineering project.