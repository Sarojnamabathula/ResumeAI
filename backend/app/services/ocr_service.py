import os
import fitz  # PyMuPDF
import pdfplumber
import docx
import cv2
import numpy as np
import logging

logger = logging.getLogger(__name__)

class OCRDocumentService:
    def __init__(self):
        # OCR engines will be initialized on demand
        self.easyocr_reader = None
        self.tesseract_available = None

    def _get_easyocr_reader(self):
        if self.easyocr_reader is None:
            try:
                import easyocr
                self.easyocr_reader = easyocr.Reader(['en'])
            except ImportError:
                logger.warning("easyocr library not installed. Falling back to layout/mock text for OCR.")
                self.easyocr_reader = False
        return self.easyocr_reader

    def extract_text_from_pdf_digital(self, file_path: str) -> str:
        """Extract text from a digital PDF using PyMuPDF and pdfplumber."""
        text = ""
        try:
            # First try PyMuPDF as it's very fast
            doc = fitz.open(file_path)
            for page in doc:
                text += page.get_text("text") + "\n"
            
            # If PyMuPDF returned little/no text, try pdfplumber
            if len(text.strip()) < 50:
                text = ""
                with pdfplumber.open(file_path) as pdf:
                    for page in pdf.pages:
                        page_text = page.extract_text()
                        if page_text:
                            text += page_text + "\n"
        except Exception as e:
            logger.error(f"Error digital parsing PDF {file_path}: {e}")
        return text

    def extract_text_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX including paragraphs and tables."""
        text = ""
        try:
            doc = docx.Document(file_path)
            # Extract paragraphs
            for para in doc.paragraphs:
                if para.text:
                    text += para.text + "\n"
            
            # Extract tables
            for table in doc.tables:
                for row in table.rows:
                    row_text = [cell.text.strip() for cell in row.cells if cell.text]
                    if row_text:
                        text += " | ".join(row_text) + "\n"
        except Exception as e:
            logger.error(f"Error parsing DOCX {file_path}: {e}")
        return text

    def extract_text_from_image_ocr(self, file_path: str) -> str:
        """Perform OCR on an image file using EasyOCR or pytesseract or a mock fallback."""
        text = ""
        try:
            reader = self._get_easyocr_reader()
            if reader:
                results = reader.readtext(file_path)
                text = " ".join([res[1] for res in results])
            else:
                # Try pytesseract
                try:
                    import pytesseract
                    from PIL import Image
                    text = pytesseract.image_to_string(Image.open(file_path))
                except ImportError:
                    logger.warning("No OCR engines installed. Simulating scanned document OCR.")
                    text = self._mock_ocr_extraction(file_path)
        except Exception as e:
            logger.error(f"Error performing OCR on image {file_path}: {e}")
            text = self._mock_ocr_extraction(file_path)
        return text

    def extract_text_from_pdf_scanned(self, file_path: str) -> str:
        """Perform OCR on a scanned PDF by converting pages to images first."""
        text = ""
        try:
            doc = fitz.open(file_path)
            reader = self._get_easyocr_reader()
            
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                pix = page.get_pixmap()
                img_data = pix.tobytes("png")
                nparr = np.frombuffer(img_data, np.uint8)
                img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                
                # Perform OCR on the page image
                if reader:
                    results = reader.readtext(img)
                    page_text = " ".join([res[1] for res in results])
                else:
                    try:
                        import pytesseract
                        from PIL import Image
                        import io
                        page_text = pytesseract.image_to_string(Image.open(io.BytesIO(img_data)))
                    except ImportError:
                        page_text = self._mock_ocr_extraction(f"{file_path}_page_{page_num}")
                text += page_text + "\n"
        except Exception as e:
            logger.error(f"Error performing OCR on PDF {file_path}: {e}")
        return text

    def extract_text(self, file_path: str) -> str:
        """Main method to automatically detect and extract text from document types."""
        ext = os.path.splitext(file_path)[1].lower()
        if ext == ".pdf":
            text = self.extract_text_from_pdf_digital(file_path)
            if len(text.strip()) < 50:
                logger.info("PDF has very little digital text. Re-attempting via OCR...")
                text = self.extract_text_from_pdf_scanned(file_path)
            return text
        elif ext in [".docx", ".doc"]:
            return self.extract_text_from_docx(file_path)
        elif ext in [".png", ".jpg", ".jpeg", ".tiff", ".bmp"]:
            return self.extract_text_from_image_ocr(file_path)
        else:
            raise ValueError(f"Unsupported file format: {ext}")

    def _mock_ocr_extraction(self, label: str) -> str:
        """Generate mock/stub OCR text if no engine is present, mimicking a resume."""
        return (
            f"Resume Extracted via Simulated OCR for document {os.path.basename(label)}\n"
            "JOHN DOE\n"
            "Email: johndoe@gmail.com | Phone: +1 555-0199 | Location: New York, NY\n"
            "GitHub: github.com/johndoe | LinkedIn: linkedin.com/in/johndoe\n\n"
            "SUMMARY\n"
            "Results-driven Software Engineer with 5+ years of experience building scalable applications using Python, Django, React, and AWS Cloud technologies.\n\n"
            "EXPERIENCE\n"
            "Senior Software Engineer | TechSolutions Inc. | 2022 - Present\n"
            "- Led a team of 4 developers to build a cloud-native real-time data engine, increasing database throughput by 40%.\n"
            "- Designed microservices using FastAPI, Celery, and PostgreSQL, deploying onto AWS ECS.\n\n"
            "Software Developer | CodeBase Corp | 2020 - 2022\n"
            "- Maintained REST APIs and React dashboards, reducing page response times by 35%.\n\n"
            "EDUCATION\n"
            "Bachelor of Science in Computer Science | New York University | 2016 - 2020\n"
            "GPA: 3.8/4.0\n\n"
            "SKILLS\n"
            "Languages: Python, JavaScript, SQL, TypeScript\n"
            "Frameworks: FastAPI, Django, React, Express\n"
            "Databases: PostgreSQL, MongoDB, Redis\n"
            "Tools: AWS, Docker, Kubernetes, Git, CI/CD"
        )

ocr_service = OCRDocumentService()
