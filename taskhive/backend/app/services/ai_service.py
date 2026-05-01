import httpx
import os
from dotenv import load_dotenv
import json
from typing import Dict, Any

load_dotenv()

# Get OpenRouter API key and model from environment
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openai/gpt-3.5-turbo")
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

async def analyze_message_for_task(message_content: str) -> Dict[str, Any]:
    """
    Analyze a message to determine if it's a task assignment using OpenRouter.
    Returns a dictionary with analysis results.
    """
    prompt = f"""
    Analyze the following message to determine if it's a task assignment:
    
    Message: "{message_content}"
    
    Return a JSON object with the following keys:
    - is_task: boolean indicating if this is a task assignment
    - task_title: string with the task title (if is_task is true)
    - task_description: string with the task description (if is_task is true)
    - due_date_mentioned: boolean indicating if a due date is mentioned
    - due_date: string with the due date (if due_date_mentioned is true)
    
    If the message is not a task assignment, set is_task to false and leave other fields empty.
    """
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{OPENROUTER_BASE_URL}/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://your-app-domain.com",  # Optional: Replace with your domain
                    "X-Title": "TaskHive"  # Optional: Your app name
                },
                json={
                    "model": OPENROUTER_MODEL,
                    "messages": [
                        {"role": "system", "content": "You are a helpful assistant that analyzes messages to determine if they contain task assignments."},
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.3
                }
            )
            
            response.raise_for_status()
            result_text = response.json()["choices"][0]["message"]["content"]
            result = json.loads(result_text)
            
            return result
    except Exception as e:
        print(f"Error analyzing message: {e}")
        return {
            "is_task": False,
            "task_title": "",
            "task_description": "",
            "due_date_mentioned": False,
            "due_date": ""
        }