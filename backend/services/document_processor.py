import fitz  # PyMuPDF
import pytesseract
from PIL import Image
import io
from langchain_text_splitters import RecursiveCharacterTextSplitter
from typing import List, Dict
import uuid

class DocumentProcessor:
    def __init__(self):
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50,
            separators=["\n\n", "\n", ". ", " ", ""],
        )

    def extract_text_from_pdf(self, file_bytes: bytes) -> List[Dict]:
        """Extract text with page numbers, falling back to OCR for scanned pages."""
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        pages = []
        for page_num, page in enumerate(doc, 1):
            text = page.get_text("text").strip()
            if len(text) < 50:   # likely scanned
                pix = page.get_pixmap(dpi=300)
                img = Image.open(io.BytesIO(pix.tobytes("png")))
                text = pytesseract.image_to_string(img)
            if text.strip():
                pages.append({"page": page_num, "text": text.strip()})
        doc.close()
        return pages

    def chunk_pages(self, pages: List[Dict], document_id: str) -> List[Dict]:
        """Split pages into overlapping chunks with metadata."""
        chunks = []
        for page_data in pages:
            page_chunks = self.splitter.split_text(page_data["text"])
            for i, chunk_text in enumerate(page_chunks):
                chunks.append({
                    "id": str(uuid.uuid4()),
                    "document_id": document_id,
                    "content": chunk_text,
                    "page_number": page_data["page"],
                    "chunk_index": len(chunks),
                    "token_count": len(chunk_text.split()),
                })
        return chunks
