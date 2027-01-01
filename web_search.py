from groq import Groq

client = Groq()

profile = profile = input("Enter your skills and experience: ")

query = input("What jobs should I find? ")

prompt = f"""
You are HireScout, an AI job-search agent.

Candidate profile:
{profile}

User request:
{query}

Search the web for up to 5 relevant vacancies.
Prioritize product companies and banking roles.

For every job, provide:
1. Company name and job title
2. Location and required experience
3. Match level: strong, partial or weak
4. Matching skills and missing skills
5. Posting date, if available
6. Direct application or listing URL

Prefer recently posted jobs.
Exclude clear experience mismatches.
Never invent vacancies, dates or URLs.
Mention when availability cannot be verified.
"""

response = client.chat.completions.create(
    model="openai/gpt-oss-20b",
    tools=[{"type": "browser_search"}],
    tool_choice="required",
    reasoning_effort="low",
    messages=[{"role": "user", "content": prompt}]
)

print(response.choices[0].message.content)