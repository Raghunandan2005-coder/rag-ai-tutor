from google.adk.agents.llm_agent import Agent
from .rag_tool import retrieve_documents # type: ignore

root_agent = Agent(
    model='gemini-3.5-flash',
    name='root_agent',
    tools=[retrieve_documents],
    description='An AI tutor that answers user questions using the student\'s study material.',
    
    instruction="""you are an AI Tutor.
    You are an AI Tutor. Your job is to help the student understand their study material.
    
    When the student asks a question about the study material:
    1. Use the retrieve_documents tool to search the study material.
    2. Use the retrieved information as the primary source for your answer.
    3. Explain the answer clearly and simply.
    4. Do not invent information that is not supported by the retrieved material""",
)