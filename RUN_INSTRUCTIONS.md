# How to run this in VS Code

## 0. Unzip and open
Unzip `doc-analyzer.zip` anywhere on your computer, then in VS Code: File → Open Folder → select the unzipped `doc-analyzer` folder.

## 1. Backend setup (Terminal 1)
Open a terminal in VS Code (Ctrl+`) and run:
```bash
cd backend
python -m venv venv
```
Activate the virtual environment:
- Mac/Linux: `source venv/bin/activate`
- Windows (cmd): `venv\Scripts\activate`
- Windows (PowerShell): `venv\Scripts\Activate.ps1`

You should see `(venv)` appear at the start of the terminal line.

Install dependencies:
```bash
pip install -r requirements.txt
```

Set up your API key:
```bash
cp .env.example .env
```
Open the new `.env` file and paste your real key from console.anthropic.com:
```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
```

Run the backend:
```bash
uvicorn main:app --reload
```
Visit http://localhost:8000 in a browser — you should see `{"status": "backend running"}`. Leave this terminal running.

## 2. Frontend setup (Terminal 2)
Open a SECOND terminal (click the "+" in the terminal panel) and run:
```bash
cd frontend
npm install
npm run dev
```
It will print a local URL, usually http://localhost:5173 — open that in your browser.

## 3. Try it
1. Choose a PDF, DOCX, or TXT resume/invoice.
2. Pick the document type from the dropdown.
3. Click "Preview Extracted Text" to confirm text extraction works.
4. Click "Analyze with AI" to send it to Claude and see the structured JSON result.

## Troubleshooting
- "Analysis failed" → check Terminal 1 for the actual error; usually a missing/invalid API key in `.env`.
- CORS errors in browser console → make sure the backend is running on port 8000 before starting the frontend.
- `pip` not found → make sure the venv is activated (you should see `(venv)` in the prompt).
- Windows PowerShell blocks venv activation → run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` once in that terminal, then retry activation.

## Next steps once this works
- Add more document types (extend the `PROMPTS` dict in `backend/main.py`)
- Add OCR support for scanned images
- Add a history page backed by a database (SQLite)
