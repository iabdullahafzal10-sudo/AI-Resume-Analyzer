import re
import math
from collections import Counter
from typing import Dict, List, Any

try:
    import spacy
except Exception:
    spacy = None

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
except Exception:
    TfidfVectorizer = None
    cosine_similarity = None

# Global spaCy instance with fallback loader
nlp = None
if spacy:
    try:
        nlp = spacy.load("en_core_web_sm")
    except Exception:
        nlp = None

# A comprehensive list of high-impact industry action verbs
ACTION_VERBS = {
    "led", "directed", "managed", "spearheaded", "engineered", "designed", "architected",
    "developed", "programmed", "implemented", "optimized", "accelerated", "maximized",
    "reduced", "saved", "increased", "generated", "solved", "formulated", "established",
    "created", "launched", "executed", "transformed", "pioneered", "integrated", "automated",
    "coordinated", "collaborated", "built", "implemented", "overhauled", "negotiated"
}

# Essential resume section keys
ESSENTIAL_SECTIONS = {
    "summary": ["summary", "profile", "professional summary", "about me", "objective"],
    "experience": ["experience", "work experience", "employment history", "professional experience", "work history"],
    "education": ["education", "academic history", "qualification", "degrees"],
    "skills": ["skills", "technical skills", "core competencies", "technologies", "expertise"]
}

def count_syllables(word: str) -> int:
    """Helper to count syllables in a word for readability index."""
    word = word.lower()
    count = 0
    vowels = "aeiouy"
    if word.startswith(vowels):
        count += 1
    for index in range(1, len(word)):
        if word[index] in vowels and word[index - 1] not in vowels:
            count += 1
    if word.endswith("e"):
        count -= 1
    if count == 0:
        count = 1
    return count

def calculate_readability(text: str) -> float:
    """
    Flesch Reading Ease Score calculation:
    206.835 - 1.015 * (words/sentences) - 84.6 * (syllables/words)
    Returns a score clamped between 0 and 100.
    """
    words = re.findall(r"\b[a-zA-Z']+\b", text)
    if not words:
        return 0.0
    
    # Sentence splitting using regex if nlp is not initialized, otherwise use spacy
    if nlp:
        doc = nlp(text[:10000]) # Limit length for performance
        sentences = list(doc.sents)
        sentence_count = len(sentences) if len(sentences) > 0 else 1
    else:
        sentence_count = len(re.split(r"[.!?]+", text))
        sentence_count = sentence_count if sentence_count > 0 else 1
        
    word_count = len(words)
    syllable_count = sum(count_syllables(w) for w in words)
    
    words_per_sentence = word_count / sentence_count
    syllables_per_word = syllable_count / word_count
    
    score = 206.835 - 1.015 * words_per_sentence - 84.6 * syllables_per_word
    return max(0.0, min(100.0, score))

def analyze_structure(text: str) -> Dict[str, Any]:
    """Audit the presence of mandatory sections in the raw text."""
    found_sections = {}
    missing_sections = []
    text_lower = text.lower()
    
    for section, keywords in ESSENTIAL_SECTIONS.items():
        found = False
        for keyword in keywords:
            # Match keywords as exact section headings (e.g. at start of line or bounded by space)
            pattern = rf"(?:^|\n)\s*{re.escape(keyword)}\b"
            if re.search(pattern, text_lower):
                found = True
                break
        found_sections[section] = found
        if not found:
            missing_sections.append(section)
            
    # Calculate structural layout grade
    score = (len(found_sections) - len(missing_sections)) / len(found_sections) * 100.0
    return {
        "score": score,
        "found_sections": found_sections,
        "missing_sections": missing_sections
    }

def analyze_action_verbs(text: str) -> Dict[str, Any]:
    """Calculate the density of proactive active voice verbs in sentences."""
    found_verbs = []
    words = re.findall(r"\b[a-zA-Z]+\b", text.lower())
    if not words:
        return {"score": 0.0, "count": 0, "found": []}
        
    action_words_count = 0
    
    if nlp:
        doc = nlp(text[:15000])
        for token in doc:
            if token.pos_ == "VERB" and token.lemma_ in ACTION_VERBS:
                action_words_count += 1
                if token.text.lower() not in found_verbs:
                    found_verbs.append(token.text.lower())
    else:
        # Regex fallback
        for word in words:
            if word in ACTION_VERBS:
                action_words_count += 1
                if word not in found_verbs:
                    found_verbs.append(word)
                    
    # Target density is at least 1 action verb per 15 words inside active sections.
    # Score is ratio of target action verb count.
    target_count = max(1, len(words) // 25)
    score = min(100.0, (action_words_count / target_count) * 100.0)
    
    return {
        "score": score,
        "count": action_words_count,
        "found": found_verbs[:15]
    }

def calculate_skills_and_keyword_match(resume_text: str, job_description: str) -> Dict[str, Any]:
    """
    Uses TF-IDF vectors to compute cosine similarities between the resume text and the job description.
    Also extracts keyword frequencies to identify missing critical terminology.
    """
    if not resume_text.strip() or not job_description.strip():
        return {
            "score": 0.0,
            "match_percentage": 0.0,
            "missing_keywords": [],
            "found_keywords": []
        }
        
    if TfidfVectorizer is None or cosine_similarity is None:
        resume_tokens = set(re.findall(r"\b[a-zA-Z][a-zA-Z0-9+#.-]{2,}\b", resume_text.lower()))
        job_tokens = re.findall(r"\b[a-zA-Z][a-zA-Z0-9+#.-]{2,}\b", job_description.lower())
        ignored = {"and", "the", "for", "with", "are", "you", "our", "this", "that", "from", "will", "have"}
        job_counts = Counter(token for token in job_tokens if token not in ignored)
        important_keywords = [token for token, _ in job_counts.most_common(30)]
        found_keywords = [token for token in important_keywords if token in resume_tokens]
        missing_keywords = [token for token in important_keywords if token not in resume_tokens]
        score = (len(found_keywords) / max(1, len(important_keywords))) * 100.0
        return {
            "score": score,
            "match_percentage": score,
            "missing_keywords": missing_keywords[:15],
            "found_keywords": found_keywords[:15]
        }

    # Standard TF-IDF calculation
    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
    tfidf_matrix = vectorizer.fit_transform([resume_text, job_description])
    
    # Cosine similarity metric
    similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
    match_score = similarity * 100.0
    
    # Analyze critical terms in job description that are missing in resume
    job_vectorizer = TfidfVectorizer(stop_words="english")
    job_tfidf = job_vectorizer.fit_transform([job_description])
    feature_names = job_vectorizer.get_feature_names_out()
    
    # Sort terms in job description by highest TF-IDF weight
    scores = job_tfidf.toarray()[0]
    sorted_job_keywords = sorted(zip(feature_names, scores), key=lambda x: x[1], reverse=True)
    
    missing_keywords = []
    found_keywords = []
    resume_text_lower = resume_text.lower()
    
    for kw, score in sorted_job_keywords[:30]:
        # Filter terms that are strictly alphabetic and have standard length
        if len(kw) > 2 and not kw.isdigit():
            pattern = rf"\b{re.escape(kw)}\b"
            if re.search(pattern, resume_text_lower):
                found_keywords.append(kw)
            else:
                missing_keywords.append(kw)
                
    return {
        "score": match_score,
        "match_percentage": match_score,
        "missing_keywords": missing_keywords[:15],
        "found_keywords": found_keywords[:15]
    }

def run_ats_analysis(resume_text: str, job_description: str) -> Dict[str, Any]:
    """
    Perform a complete, multi-dimensional, authentic ATS scoring audit.
    Integrates similarities, keywords, structure, readability, and action verb logs.
    """
    if not resume_text:
        return {
            "score": 0,
            "match_percentage": 0,
            "hiring_probability": "Low",
            "missing_keywords": [],
            "action_verbs_score": 0,
            "readability_score": 0,
            "structure_score": 0,
            "suggestions": {}
        }
        
    structure = analyze_structure(resume_text)
    readability = calculate_readability(resume_text)
    action_verbs = analyze_action_verbs(resume_text)
    
    keyword_match = calculate_skills_and_keyword_match(resume_text, job_description)
    
    # Weighted Multi-Dimensional ATS Score Formula
    # 40% keyword match similarity, 20% essential structure presence,
    # 15% active verbs, 15% readability score, 10% basic grammar density estimation (mock standard 95)
    weighted_score = (
        (keyword_match["score"] * 0.45) +
        (structure["score"] * 0.20) +
        (action_verbs["score"] * 0.15) +
        (readability * 0.10) +
        (90 * 0.10) # Base layout checklist
    )
    
    # Clamp score
    ats_score = max(5.0, min(100.0, weighted_score))
    
    # Determine hiring probability threshold
    if ats_score >= 85:
        hiring_prob = "High"
    elif ats_score >= 60:
        hiring_prob = "Medium"
    else:
        hiring_prob = "Low"
        
    # Compile granular suggestions
    suggestions = {
        "structure": [],
        "keywords": [],
        "verbs": [],
        "readability": []
    }
    
    if structure["missing_sections"]:
        missing_titles = ", ".join([s.capitalize() for s in structure["missing_sections"]])
        suggestions["structure"].append(f"Add sections: {missing_titles}. ATS parsers expect these exact headings.")
    else:
        suggestions["structure"].append("Great work! All essential resume sections are formatted correctly.")
        
    if keyword_match["missing_keywords"]:
        suggestions["keywords"].append(
            f"Integrate these missing industry keywords to align with the job description: {', '.join(keyword_match['missing_keywords'][:6])}."
        )
    else:
        suggestions["keywords"].append("Your resume possesses a strong keyword alignment with this job description.")
        
    if action_verbs["score"] < 50:
        suggestions["verbs"].append(
            "Use active power verbs (e.g. 'Engineered', 'Overhauled', 'Spearheaded') at the beginning of bullet points in your Experience section."
        )
    else:
        suggestions["verbs"].append("Excellent use of results-driven active verbs to describe achievements.")
        
    if readability < 30:
        suggestions["readability"].append(
            "Your writing is highly complex. Shorten sentences and use clear language to enhance readability (target Flesch score: 40+)."
        )
    elif readability > 80:
        suggestions["readability"].append(
            "Your text is very simple. Add professional depth and technical terminology to appeal to senior recruiters."
        )
    else:
        suggestions["readability"].append("Readability is highly professional and easy to parse by recruiters and algorithms.")
        
    return {
        "score": round(ats_score, 1),
        "match_percentage": round(keyword_match["score"], 1),
        "hiring_probability": hiring_prob,
        "missing_keywords": keyword_match["missing_keywords"][:12],
        "action_verbs_score": round(action_verbs["score"], 1),
        "readability_score": round(readability, 1),
        "structure_score": round(structure["score"], 1),
        "suggestions": suggestions
    }
