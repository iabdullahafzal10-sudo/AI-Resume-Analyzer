import os
import io
import re
import pickle
import math
import hashlib
from typing import List, Dict, Any, Tuple, Optional

try:
    import numpy as np
except Exception:
    np = None

try:
    import faiss
except Exception:
    faiss = None

try:
    from pypdf import PdfReader
except Exception:
    PdfReader = None

try:
    from docx import Document
except Exception:
    Document = None

try:
    from openai import OpenAI
except Exception:
    OpenAI = None

# Initialize sentence-transformers lazily to avoid heavy startup overhead when OpenAI API is active
_local_embed_model = None

def get_local_embedding_model():
    """Lazily load the sentence-transformers model to optimize system memory."""
    global _local_embed_model
    if _local_embed_model is None:
        from sentence_transformers import SentenceTransformer
        _local_embed_model = SentenceTransformer("all-MiniLM-L6-v2")
    return _local_embed_model

def get_openai_client() -> Optional[OpenAI]:
    """Retrieve OpenAI client if API key is provided."""
    api_key = os.getenv("OPENAI_API_KEY")
    if api_key and OpenAI:
        return OpenAI(api_key=api_key)
    return None

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract plain text from uploaded PDF bytes."""
    if PdfReader is None:
        raise RuntimeError("PDF parsing requires the optional pypdf package.")
    pdf_file = io.BytesIO(file_bytes)
    reader = PdfReader(pdf_file)
    text = ""
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted + "\n"
    return text

def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract plain text from uploaded Word (DOCX) bytes, including table details."""
    if Document is None:
        raise RuntimeError("DOCX parsing requires the optional python-docx package.")
    docx_file = io.BytesIO(file_bytes)
    doc = Document(docx_file)
    text = []
    
    # Extract from normal paragraphs
    for para in doc.paragraphs:
        if para.text.strip():
            text.append(para.text)
            
    # Extract from tables
    for table in doc.tables:
        for row in table.rows:
            row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if row_text:
                text.append(" | ".join(row_text))
                
    return "\n".join(text)

def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
    """Splits a document into overlapping semantic blocks (paragraphs and sentences)."""
    # Split text by paragraphs first
    paragraphs = text.split("\n\n")
    chunks = []
    current_chunk = []
    current_length = 0
    
    for para in paragraphs:
        para = para.strip()
        if not para:
            continue
            
        words = para.split(" ")
        para_len = len(words)
        
        if current_length + para_len <= chunk_size:
            current_chunk.append(para)
            current_length += para_len
        else:
            # If paragraph itself is too large, split by sentences
            if para_len > chunk_size:
                sentences = re.split(r'(?<=[.!?])\s+', para)
                for sent in sentences:
                    sent_words = sent.split(" ")
                    sent_len = len(sent_words)
                    if current_length + sent_len <= chunk_size:
                        current_chunk.append(sent)
                        current_length += sent_len
                    else:
                        if current_chunk:
                            chunks.append("\n".join(current_chunk))
                        current_chunk = [sent]
                        current_length = sent_len
            else:
                chunks.append("\n".join(current_chunk))
                # Add overlap from last paragraph
                overlap_words = current_chunk[-1].split(" ")[-overlap:] if current_chunk else []
                current_chunk = [" ".join(overlap_words), para] if overlap_words else [para]
                current_length = len(current_chunk[0].split(" ")) + para_len
                
    if current_chunk:
        chunks.append("\n".join(current_chunk))
        
    return [c for c in chunks if c.strip()]

def _fallback_embedding(text: str, dimension: int = 64) -> List[float]:
    """Create a deterministic lightweight embedding when AI vector packages are absent."""
    vector = [0.0] * dimension
    for token in re.findall(r"\b[a-zA-Z][a-zA-Z0-9+#.-]{1,}\b", text.lower()):
        digest = hashlib.sha256(token.encode("utf-8")).digest()
        idx = int.from_bytes(digest[:2], "big") % dimension
        sign = 1.0 if digest[2] % 2 == 0 else -1.0
        vector[idx] += sign

    norm = math.sqrt(sum(value * value for value in vector)) or 1.0
    return [value / norm for value in vector]

def get_embeddings(texts: List[str]):
    """
    Generates embedding vectors for a list of strings.
    Uses OpenAI embeddings if key is present; otherwise falls back to local sentence-transformers.
    """
    client = get_openai_client()
    if client:
        try:
            response = client.embeddings.create(
                input=texts,
                model="text-embedding-3-small"
            )
            embeddings = [data.embedding for data in response.data]
            if np is not None:
                return np.array(embeddings, dtype=np.float32)
        except Exception as e:
            # Fall back to local if API errors out
            pass
            
    # Local transformer models are accurate but slow to load; keep them opt-in for snappy defaults.
    if np is not None and os.getenv("USE_LOCAL_TRANSFORMERS", "0") == "1":
        try:
            model = get_local_embedding_model()
            embeddings = model.encode(texts)
            return np.array(embeddings, dtype=np.float32)
        except Exception:
            pass

    embeddings = [_fallback_embedding(text) for text in texts]
    if np is not None:
        return np.array(embeddings, dtype=np.float32)
    return embeddings

class LocalVectorStore:
    """
    An ultra-reliable local vector database powered by FAISS.
    Persists data and metadata seamlessly to the local filesystem.
    """
    def __init__(self, index_name: str = "ai_resume_vector_store"):
        self.index_path = f"./{index_name}.faiss"
        self.meta_path = f"./{index_name}.pkl"
        self.dimension = 1536 if get_openai_client() else (384 if np is not None and faiss is not None else 64)
        
        # Initialize or load FAISS Index
        if os.path.exists(self.index_path) and os.path.exists(self.meta_path):
            try:
                with open(self.meta_path, "rb") as f:
                    stored = pickle.load(f)
                if faiss is not None and np is not None:
                    self.index = faiss.read_index(self.index_path)
                    self.metadata = stored
                else:
                    self.index = stored.get("vectors", [])
                    self.metadata = stored.get("metadata", {})
            except Exception:
                self._create_empty_store()
        else:
            self._create_empty_store()
            
    def _create_empty_store(self):
        self.index = faiss.IndexFlatL2(self.dimension) if faiss is not None and np is not None else []
        self.metadata = {}
        
    def save(self):
        """Persist index state and metadata variables."""
        if faiss is not None and np is not None:
            faiss.write_index(self.index, self.index_path)
            payload = self.metadata
        else:
            payload = {"vectors": self.index, "metadata": self.metadata}

        with open(self.meta_path, "wb") as f:
            pickle.dump(payload, f)
            
    def add_documents(self, texts: List[str], metadata_list: List[Dict[str, Any]]):
        """Embeds text chunks and inserts them into the FAISS index with metadata."""
        if not texts:
            return
            
        embeddings = get_embeddings(texts)
        
        embedding_dimension = embeddings.shape[1] if hasattr(embeddings, "shape") else len(embeddings[0])

        # Verify alignment of dimensions
        if embedding_dimension != self.dimension:
            # Recreate store if dimension changed (e.g. key added/removed post startup)
            self.dimension = embedding_dimension
            self._create_empty_store()

        if faiss is not None and np is not None:
            current_size = self.index.ntotal
            self.index.add(embeddings)
        else:
            current_size = len(self.index)
            self.index.extend([list(vector) for vector in embeddings])
        
        # Store metadata linked to integer indices
        for i, meta in enumerate(metadata_list):
            self.metadata[current_size + i] = {
                "text": texts[i],
                "meta": meta
            }
        self.save()
        
    def search(self, query: str, k: int = 4, filter_dict: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        """
        Search for top-K matching chunks.
        Supports filter metadata maps (e.g. matching only user_id or resume_id).
        """
        index_size = self.index.ntotal if faiss is not None and np is not None else len(self.index)
        if index_size == 0:
            return []
            
        query_vector = get_embeddings([query])
        query_dimension = query_vector.shape[1] if hasattr(query_vector, "shape") else len(query_vector[0])
        
        # If dimension mismatch occurs, return empty list
        if query_dimension != self.dimension:
            return []

        if faiss is None or np is None:
            query_list = list(query_vector[0])
            scored_indices = []
            for idx, vector in enumerate(self.index):
                distance = math.sqrt(sum((a - b) ** 2 for a, b in zip(query_list, vector)))
                scored_indices.append((distance, idx))
            scored_indices.sort(key=lambda item: item[0])
            candidate_pairs = scored_indices[: k * 2]
        else:
            distances, indices = self.index.search(query_vector, k * 2) # Fetch extra for filter leeway
            candidate_pairs = [(float(distances[0][i]), int(idx)) for i, idx in enumerate(indices[0])]
            
        results = []
        for distance, idx in candidate_pairs:
            if idx == -1 or idx not in self.metadata:
                continue
                
            doc = self.metadata[idx]
            match_filter = True
            
            # Apply metadata filters
            if filter_dict:
                for key, val in filter_dict.items():
                    if doc["meta"].get(key) != val:
                        match_filter = False
                        break
                        
            if match_filter:
                results.append({
                    "text": doc["text"],
                    "metadata": doc["meta"],
                    "score": float(distance)
                })
                if len(results) >= k:
                    break
                    
        return results

    def clear_user_documents(self, user_id: int):
        """Clears all indexed chunks associated with a specific user_id."""
        # Simple implementation: reconstruct index filtering out user_id chunks
        remaining_texts = []
        remaining_meta = []
        
        for idx, doc in self.metadata.items():
            if doc["meta"].get("user_id") != user_id:
                remaining_texts.append(doc["text"])
                remaining_meta.append(doc["meta"])
                
        self._create_empty_store()
        if remaining_texts:
            self.add_documents(remaining_texts, remaining_meta)
        else:
            self.save()
            
