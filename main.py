import json
from groq import Groq
from job_search import fetch_jobs

client = Groq()

# Tell the LLM which tool it can use
tools = [{
    "type": "function",
    "function": {
        "name": "fetch_jobs",
        "description": "Search the local job dataset by skill",
        "parameters": {
            "type": "object",
            "properties": {
                "keyword": {"type": "string"}
            },
            "required": ["keyword"]
        }
    }
}]

messages = [
    {"role": "system", "content": "You are a job-search assistant. Use the tool to find saved listings. Never invent jobs. The dataset contains sample listings for now."},
    {"role": "user", "content": input("What job are you looking for? ")}
]

for _ in range(3):
    response = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=messages,
        tools=tools,
        tool_choice="auto"
    )
    message = response.choices[0].message

    if not message.tool_calls:
        print(message.content)
        break

    messages.append(message)

    for call in message.tool_calls:
        args = json.loads(call.function.arguments)
        print("Agent using tool:", call.function.name, args)
        result = fetch_jobs(args["keyword"])

        messages.append({
            "role": "tool",
            "tool_call_id": call.id,
            "content": json.dumps(result)
        })
else:
    print("Agent reached its step limit.")