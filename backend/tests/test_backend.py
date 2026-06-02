import pytest
from app.services.ats_engine import calculate_readability, analyze_action_verbs, calculate_skills_and_keyword_match, run_ats_analysis

def test_calculate_readability():
    """Verify Flesch Reading Ease calculations and boundary clamps."""
    simple_text = "The quick brown fox jumps over the lazy dog. This is extremely simple text."
    complex_text = "The multidimensional structural topology of the asynchronous microservices architecture demonstrates high cognitive load."
    
    simple_score = calculate_readability(simple_text)
    complex_score = calculate_readability(complex_text)
    
    assert simple_score > complex_score
    assert 0.0 <= simple_score <= 100.0
    assert 0.0 <= complex_score <= 100.0

def test_analyze_action_verbs():
    """Verify action verb detection, density calculation, and custom lemmatizations."""
    verb_rich_text = "Led a global engineering team. Spearheaded RAG vector pipelines. Engineered Next.js dashboards and optimized databases."
    verb_poor_text = "This is a resume of a developer who worked at a company. Tasks were basic."
    
    rich_analysis = analyze_action_verbs(verb_rich_text)
    poor_analysis = analyze_action_verbs(verb_poor_text)
    
    assert rich_analysis["score"] > poor_analysis["score"]
    assert "led" in rich_analysis["found"] or "spearheaded" in rich_analysis["found"] or "engineered" in rich_analysis["found"]

def test_calculate_skills_and_keyword_match():
    """Verify TF-IDF lexical matches and cosine similarities between description and resume."""
    resume = "I am a Senior Software Engineer skilled in React, Next.js, FastAPI, PostgreSQL, and Docker."
    job_desc = "Looking for a Senior Software Engineer with expertise in React, Next.js, FastAPI, and PostgreSQL."
    irrelevant_job = "Hiring a Dental Assistant to assist in routine cleaning and patient operations."
    
    good_match = calculate_skills_and_keyword_match(resume, job_desc)
    poor_match = calculate_skills_and_keyword_match(resume, irrelevant_job)
    
    assert good_match["score"] > poor_match["score"]
    assert "react" in good_match["found_keywords"]
    assert len(poor_match["missing_keywords"]) > 0

def test_run_ats_analysis():
    """Verify the integration of the multi-dimensional grading engine."""
    resume = "Alexander Wright. Lead Full-Stack Engineer.\n\nSummary\nExperienced developer.\n\nExperience\nLed and spearheaded complex vector databases.\n\nSkills\nReact, Next.js, Python, FastAPI.\n\nEducation\nBachelor of Computer Science."
    job_desc = "Senior Engineer skilled in Python, React, Next.js, and FastAPI."
    
    report = run_ats_analysis(resume, job_desc)
    
    assert report["score"] > 0
    assert report["readability_score"] > 0
    assert report["structure_score"] == 100.0 # All sections are present
    assert len(report["suggestions"]["keywords"]) > 0
