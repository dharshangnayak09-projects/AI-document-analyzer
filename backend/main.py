import os
import json
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import fitz  # PyMuPDF
import docx
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1",
)

PROMPTS = {
    "resume": """Analyze this resume text. Return ONLY valid JSON, no markdown fences, in this shape:
Keep the response concise — no more than 3-4 items per list field.
{{
  "name": string,
  "skills": [string],
  "experience_years_estimate": number,
  "education": [string],
  "missing_sections": [string],
  "improvement_suggestions": [string]
}}

Resume text:
{text}
""",
    "invoice": """Extract structured data from this invoice text. Return ONLY valid JSON, no markdown fences, in this shape:
Keep the response concise — no more than 3-4 items per list field.
{{
  "vendor": string,
  "invoice_date": string,
  "due_date": string,
  "line_items": [{{"description": string, "amount": number}}],
  "total": number,
  "flags": [string]
}}

Invoice text:
{text}
""",
}


def extract_text(filename: str, contents: bytes) -> str:
    name = filename.lower()
    if name.endswith(".pdf"):
        doc = fitz.open(stream=contents, filetype="pdf")
        return "".join(page.get_text() for page in doc)
    elif name.endswith(".docx"):
        # python-docx needs a file-like object
        import io
        d = docx.Document(io.BytesIO(contents))
        return "\n".join(p.text for p in d.paragraphs)
    elif name.endswith(".txt"):
        return contents.decode("utf-8", errors="ignore")
    else:
        return ""


def clean_text(text: str) -> str:
    lines = [line.strip() for line in text.splitlines()]
    lines = [line for line in lines if line]
    return "\n".join(lines)


@app.get("/")
def root():
    return {"status": "backend running"}


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    contents = await file.read()
    raw_text = extract_text(file.filename, contents)
    cleaned = clean_text(raw_text)
    return {"filename": file.filename, "extracted_text": cleaned}


@app.post("/analyze")
async def analyze(file: UploadFile = File(...), doc_type: str = Form(...)):
    contents = await file.read()
    raw_text = extract_text(file.filename, contents)
    cleaned = clean_text(raw_text)

    prompt_template = PROMPTS.get(doc_type)
    if not prompt_template:
        return {"error": f"Unsupported doc_type: {doc_type}"}

    prompt = prompt_template.format(text=cleaned[:8000])  # keep prompt bounded

    completion = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        max_tokens=2000,
        messages=[{"role": "user", "content": prompt}],
    )

    raw_response = completion.choices[0].message.content

    # strip markdown fences if present
    clean_json_str = raw_response.strip()
    if clean_json_str.startswith("```"):
        clean_json_str = clean_json_str.strip("`")
        clean_json_str = clean_json_str.replace("json\n", "", 1)

    try:
        parsed = json.loads(clean_json_str)
    except json.JSONDecodeError:
        parsed = {"raw_response": raw_response, "parse_error": True}

    return {"filename": file.filename, "doc_type": doc_type, "analysis": parsed}
