import json
from typing import Dict, List, Any, Optional
from pydantic import BaseModel, Field
from .rag_pipeline import LocalVectorStore
from .ats_engine import run_ats_analysis
from .openai_service import get_async_openai_client, stream_openai_chat

# Pydantic Schemas for Intent classification & response structures
class IntentOutput(BaseModel):
    intent: str = Field(description="One of: 'chat', 'improve_resume', 'generate_resume', 'cover_letter', 'ats_analysis', 'career_coaching', 'job_matching'")
    urgency: str = Field(description="Low, Medium, or High")
    summary: str = Field(description="A brief 1-sentence summary of what the user wants.")

class CareerCoachOutput(BaseModel):
    reply: str
    suggested_prompts: List[str]
    insights: Optional[Dict[str, Any]] = None

# Custom Prompt templates for special chains
PROMPT_TEMPLATES = {
    "system_base": (
        "You are an Elite Enterprise AI Career Coach, ATS Specialist, and HR consultant. "
        "Your mission is to provide high-fidelity, professional, human-like answers. "
        "Avoid robotic phrasing (e.g. 'Sure, I can help with that' or generic summaries). "
        "Synthesize all injected context (such as resume vectors, scores) naturally. "
        "If you do not know something, state it transparently rather than making up claims."
    ),
    "career_coaching": (
        "Focus on giving technical resume tips, suggesting project ideas, mock interview preparation (STAR format), "
        "or identifying skills gaps. Guide the user with actionable next steps."
    ),
    "resume_improvement": (
        "Provide bulleted suggestions detailing exactly how to reword items to add metrics, active verbs, and keywords."
    )
}

class AIOrchestrator:
    """
    Centralized controller that orchestrates conversation flows, performs
    semantic queries, builds rich prompts, and routes requests to OpenAI or Fallbacks.
    """
    def __init__(self):
        self.vector_store = LocalVectorStore()

    async def classify_intent(self, user_message: str) -> IntentOutput:
        """Analyze message text to determine user's target intention."""
        client = get_async_openai_client()
        message_lower = user_message.lower()
        
        # Rule-based fast intent classifiers (Fail-safe)
        intent = "chat"
        if "cover letter" in message_lower:
            intent = "cover_letter"
        elif "ats" in message_lower or "score" in message_lower or "analyze" in message_lower:
            intent = "ats_analysis"
        elif "improve" in message_lower or "rewrite" in message_lower or "optimize" in message_lower:
            intent = "improve_resume"
        elif "match" in message_lower or "job" in message_lower:
            intent = "job_matching"
        elif "interview" in message_lower or "career" in message_lower or "coaching" in message_lower:
            intent = "career_coaching"
        elif "builder" in message_lower or "generate resume" in message_lower:
            intent = "generate_resume"
            
        if client:
            try:
                system_prompt = (
                    "You are a routing system. Classify the user's intent. "
                    "Return strictly JSON matching this structure:\n"
                    "{\n"
                    "  \"intent\": \"chat|improve_resume|generate_resume|cover_letter|ats_analysis|career_coaching|job_matching\",\n"
                    "  \"urgency\": \"Low|Medium|High\",\n"
                    "  \"summary\": \"description\"\n"
                    "}"
                )
                response = await client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_message}
                    ],
                    response_format={"type": "json_object"},
                    temperature=0.0
                )
                data = json.loads(response.choices[0].message.content)
                return IntentOutput(**data)
            except Exception:
                pass
                
        return IntentOutput(intent=intent, urgency="Medium", summary="Analyzed locally via rule-based classifier.")

    async def orchestrate_chat_stream(
        self, 
        user_message: str, 
        history: List[Dict[str, str]], 
        user_id: int, 
        active_resume_id: Optional[int] = None,
        active_resume_text: Optional[str] = None
    ):
        """
        Gathers vector history, queries similarity segments, builds contextual prompt blocks,
        and streams token-by-token SSE responses.
        """
        # Step 1: Detect intent
        intent_info = await self.classify_intent(user_message)
        
        # Step 2: Query Semantic RAG database for extra context
        search_results = self.vector_store.search(user_message, k=3, filter_dict={"user_id": user_id})
        rag_context = "\n".join([doc["text"] for doc in search_results]) if search_results else ""
        
        # Step 3: Run quick lexical ATS scoring if active resume and job details are available
        ats_context = ""
        if active_resume_text and "ats" in intent_info.intent:
            ats_report = run_ats_analysis(active_resume_text, user_message)
            ats_context = (
                f"\n[ATS Report Context]\n"
                f"Overall Score: {ats_report['score']}/100\n"
                f"Readability Score: {ats_report['readability_score']}\n"
                f"Keyword Overlap Match: {ats_report['match_percentage']}%\n"
                f"Missing Keywords: {', '.join(ats_report['missing_keywords'])}\n"
            )
            
        # Step 4: Assemble Prompt payload
        system_instructions = (
            f"{PROMPT_TEMPLATES['system_base']}\n"
            f"Detected User Intent: {intent_info.intent.upper()} (Summary: {intent_info.summary})\n"
        )
        
        if intent_info.intent == "career_coaching":
            system_instructions += f"\n{PROMPT_TEMPLATES['career_coaching']}"
        elif intent_info.intent == "improve_resume":
            system_instructions += f"\n{PROMPT_TEMPLATES['resume_improvement']}"
            
        if rag_context:
            system_instructions += f"\n[Retrieved Resume Segments (RAG Context)]\n{rag_context}\n"
            
        if ats_context:
            system_instructions += ats_context
            
        # Assemble message payload keeping sliding memory history intact
        messages = [{"role": "system", "content": system_instructions}]
        
        # Inject standard historical conversation block
        for msg in history[-8:]: # Limit to 8 messages to prevent context overflow
            messages.append(msg)
            
        # Append latest query
        messages.append({"role": "user", "content": user_message})
        
        # Step 5: Delegate to Openai SSE streaming compiler
        async for token_sse in stream_openai_chat(messages):
            yield token_sse
