import { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000";

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={handleCopy}
      title="Copy to clipboard"
      style={{
        position: "absolute",
        top: 14,
        right: 14,
        background: copied ? "#dcfce7" : "#ffffff",
        border: `1px solid ${copied ? "#86efac" : "#e2e8f0"}`,
        color: copied ? "#166534" : "#475569",
        borderRadius: 8,
        padding: "6px 12px",
        display: "flex",
        alignItems: "center",
        gap: 6,
        fontSize: 12,
        fontWeight: 600,
        cursor: "pointer",
        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
        transition: "all 0.2s ease",
        zIndex: 2,
      }}
    >
      {copied ? (
        <>
          <span>✓</span> Copied
        </>
      ) : (
        <>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          Copy
        </>
      )}
    </button>
  );
}

export default function App() {
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState("resume");
  const [extractedText, setExtractedText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("analysis");

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setExtractedText("");
      setAnalysis(null);
      setError("");
    }
  };

  const handleExtractOnly = async () => {
    if (!file) return;
    setError("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await axios.post(`${API_BASE}/upload`, formData);
      setExtractedText(res.data.extracted_text);
      setActiveTab("raw");
    } catch (err) {
      setError("Extraction failed. Is the backend server running on port 8000?");
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setAnalysis(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("doc_type", docType);
    try {
      const res = await axios.post(`${API_BASE}/analyze`, formData);
      if (res.data.error) {
        setError(res.data.error);
      } else {
        setAnalysis(res.data.analysis);
        if (res.data.extracted_text) {
          setExtractedText(res.data.extracted_text);
        }
        setActiveTab("analysis");
      }
    } catch (err) {
      setError("Analysis failed. Check your backend terminal logs and .env API key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: "#f8fafc",
        minHeight: "100vh",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        color: "#0f172a",
        padding: "40px 20px",
      }}
    >
      <div style={{ maxWidth: 840, margin: "0 auto" }}>
        {/* Top Header */}
        <header style={{ marginBottom: 32, textAlign: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "#e0e7ff",
              color: "#4338ca",
              padding: "6px 14px",
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 12,
            }}
          >
            ✨ AI Document Intelligence
          </div>
          <h1
            style={{
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              margin: "0 0 8px 0",
            }}
          >
            AI Document Analyzer
          </h1>
          <p style={{ color: "#64748b", margin: 0, fontSize: 15 }}>
            Upload contracts, study material, certificates, receipts, or resumes for AI processing.
          </p>
        </header>

        {/* Upload Control Card */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: 16,
            border: "1px solid #e2e8f0",
            padding: 24,
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
            marginBottom: 28,
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
            {/* Custom File Picker Input with Change Arrow */}
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 8 }}>
                Document File
              </label>
              <label
                htmlFor="file-upload"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  border: "2px dashed #cbd5e1",
                  borderRadius: 10,
                  padding: "12px 16px",
                  background: "#f8fafc",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  minHeight: 46,
                  boxSizing: "border-box",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, overflow: "hidden", marginRight: 8 }}>
                  <span style={{ fontSize: 16 }}>📄</span>
                  <span
                    style={{
                      fontSize: 13,
                      color: file ? "#0f172a" : "#64748b",
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {file ? file.name : "Click to select file"}
                  </span>
                </div>

                {/* Change File Arrow / Dropdown Icon */}
                <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#2563eb", fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
                  {file ? "Change" : "Browse"}
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>

                <input
                  id="file-upload"
                  type="file"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            {/* Document Type Selector */}
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 8 }}>
                Document Type
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                style={{
                  width: "100%",
                  height: 46,
                  padding: "0 12px",
                  borderRadius: 10,
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  fontSize: 14,
                  color: "#0f172a",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              >
                <option value="resume">Resume Analysis</option>
                <option value="invoice">Invoice Extraction</option>
                <option value="legal">Legal Document / Contract</option>
                <option value="notes">Class Notes / Study Material</option>
                <option value="certificate">Certificate</option>
                <option value="receipt">Receipt (Expense Tracking)</option>
                <option value="assignment">Assignment Brief</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={handleExtractOnly}
              disabled={!file}
              style={{
                flex: 1,
                padding: "12px 16px",
                borderRadius: 10,
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                color: !file ? "#94a3b8" : "#334155",
                fontWeight: 600,
                fontSize: 14,
                cursor: !file ? "not-allowed" : "pointer",
              }}
            >
              Preview Extracted Text
            </button>
            <button
              onClick={handleAnalyze}
              disabled={!file || loading}
              style={{
                flex: 1.5,
                padding: "12px 20px",
                borderRadius: 10,
                border: "none",
                background: !file || loading ? "#94a3b8" : "linear-gradient(135deg, #2563eb, #1d4ed8)",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: 14,
                cursor: !file || loading ? "not-allowed" : "pointer",
                boxShadow: "0 2px 4px rgba(37,99,235,0.2)",
              }}
            >
              {loading ? "Analyzing with AI..." : "⚡ Run AI Analysis"}
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#dc2626",
              padding: 16,
              borderRadius: 12,
              marginBottom: 24,
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* Navigation Tabs */}
        {(extractedText || analysis) && (
          <div style={{ display: "flex", gap: 8, marginBottom: 16, borderBottom: "1px solid #e2e8f0", paddingBottom: 8 }}>
            <button
              onClick={() => setActiveTab("analysis")}
              disabled={!analysis}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                border: "none",
                background: activeTab === "analysis" ? "#0f172a" : "transparent",
                color: activeTab === "analysis" ? "#ffffff" : "#64748b",
                fontWeight: 600,
                fontSize: 14,
                cursor: !analysis ? "not-allowed" : "pointer",
                opacity: !analysis ? 0.5 : 1,
              }}
            >
              AI Analysis
            </button>
            <button
              onClick={() => setActiveTab("raw")}
              disabled={!extractedText}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                border: "none",
                background: activeTab === "raw" ? "#0f172a" : "transparent",
                color: activeTab === "raw" ? "#ffffff" : "#64748b",
                fontWeight: 600,
                fontSize: 14,
                cursor: !extractedText ? "not-allowed" : "pointer",
                opacity: !extractedText ? 0.5 : 1,
              }}
            >
              Extracted Text
            </button>
          </div>
        )}

        {/* View: Extracted Raw Text */}
        {activeTab === "raw" && extractedText && (
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 16,
              padding: 24,
              position: "relative",
              boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
            }}
          >
            <CopyButton text={extractedText} />
            <h3 style={{ margin: "0 0 16px 0", fontSize: 16, color: "#334155" }}>Parsed Document Text</h3>
            <div
              style={{
                background: "#f8fafc",
                borderRadius: 10,
                padding: 20,
                maxHeight: 360,
                overflowY: "auto",
                border: "1px solid #f1f5f9",
              }}
            >
              {extractedText
                .slice(0, 1500)
                .split("\n")
                .filter((line) => line.trim() !== "")
                .map((line, i) => (
                  <p key={i} style={{ margin: "0 0 8px 0", fontSize: 14, lineHeight: 1.6, color: "#334155" }}>
                    {line}
                  </p>
                ))}
            </div>
          </div>
        )}

        {/* View: Structured AI Analysis */}
        {activeTab === "analysis" && analysis && !analysis.parse_error && (
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 16,
              padding: 28,
              position: "relative",
              boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
            }}
          >
            <CopyButton text={JSON.stringify(analysis, null, 2)} />

            {/* General Header Title */}
            <div style={{ borderBottom: "1px solid #f1f5f9", paddingBottom: 16, marginBottom: 20 }}>
              <h2 style={{ margin: "0 0 6px 0", fontSize: 22, color: "#0f172a" }}>
                {analysis.title || analysis.name || analysis.credential_name || analysis.merchant || "Analysis Result"}
              </h2>
            </div>

            {/* 1. RESUME SECTION */}
            {analysis.experience_years_estimate !== undefined && (
              <div style={{ marginBottom: 16 }}>
                <span style={{ display: "inline-block", background: "#f1f5f9", color: "#475569", padding: "4px 10px", borderRadius: 6, fontSize: 13, fontWeight: 500 }}>
                  ⏱ Estimated Experience: <strong>{analysis.experience_years_estimate} years</strong>
                </span>
              </div>
            )}
            {analysis.skills && analysis.skills.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", margin: "0 0 10px 0" }}>Skills</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {analysis.skills.map((skill, i) => (
                    <span key={i} style={{ background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe", padding: "4px 12px", borderRadius: 16, fontSize: 13, fontWeight: 500 }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 2. LEGAL / CONTRACT SECTION */}
            {(analysis.plain_language_summary || analysis.summary) && docType === "legal" && (
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18, marginBottom: 20 }}>
                <h3 style={{ fontSize: 14, textTransform: "uppercase", letterSpacing: "0.05em", color: "#475569", margin: "0 0 8px 0" }}>Plain-Language Summary</h3>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#334155" }}>
                  {analysis.plain_language_summary || analysis.summary}
                </p>
              </div>
            )}
            {analysis.clause_flags && analysis.clause_flags.length > 0 && (
              <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <h3 style={{ color: "#b45309", margin: "0 0 8px 0", fontSize: 15 }}>⚠️ Key Clause Flags (Termination / Liability / Payment)</h3>
                <ul style={{ margin: 0, paddingLeft: 20, color: "#92400e", fontSize: 14, lineHeight: 1.6 }}>
                  {analysis.clause_flags.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 3. CLASS NOTES SECTION */}
            {analysis.key_points && analysis.key_points.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", margin: "0 0 10px 0" }}>Key Concept Summary</h3>
                <ul style={{ margin: 0, paddingLeft: 20, color: "#334155", fontSize: 14, lineHeight: 1.6 }}>
                  {analysis.key_points.map((pt, i) => (
                    <li key={i} style={{ marginBottom: 4 }}>{pt}</li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.revision_checklist && analysis.revision_checklist.length > 0 && (
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <h3 style={{ color: "#15803d", margin: "0 0 8px 0", fontSize: 15 }}>📋 Revision Checklist</h3>
                <ul style={{ margin: 0, paddingLeft: 20, color: "#166534", fontSize: 14, lineHeight: 1.6 }}>
                  {analysis.revision_checklist.map((chk, i) => (
                    <li key={i} style={{ marginBottom: 4 }}>{chk}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 4. CERTIFICATE SECTION */}
            {analysis.issuing_body && (
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18, marginBottom: 20 }}>
                <h3 style={{ fontSize: 14, textTransform: "uppercase", letterSpacing: "0.05em", color: "#475569", margin: "0 0 12px 0" }}>Certificate Details</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 14, color: "#334155" }}>
                  <div><strong>Issuing Body:</strong> {analysis.issuing_body}</div>
                  {analysis.credential_name && <div><strong>Credential:</strong> {analysis.credential_name}</div>}
                  {analysis.issue_date && <div><strong>Date Issued:</strong> {analysis.issue_date}</div>}
                  {analysis.validity && <div><strong>Validity / Expiry:</strong> {analysis.validity}</div>}
                </div>
              </div>
            )}

            {/* 5. RECEIPT / INVOICE DETAILS */}
            {(analysis.merchant || analysis.vendor) && (
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18, marginBottom: 20 }}>
                <h3 style={{ fontSize: 14, textTransform: "uppercase", letterSpacing: "0.05em", color: "#475569", margin: "0 0 12px 0" }}>Transaction Details</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 14, color: "#334155" }}>
                  <div><strong>Merchant / Vendor:</strong> {analysis.merchant || analysis.vendor}</div>
                  {(analysis.amount || analysis.total) && <div><strong>Total:</strong> {analysis.amount || analysis.total}</div>}
                  {(analysis.date || analysis.invoice_date) && <div><strong>Date:</strong> {analysis.date || analysis.invoice_date}</div>}
                  {analysis.due_date && <div><strong>Due Date:</strong> {analysis.due_date}</div>}
                </div>
              </div>
            )}
            {analysis.items && analysis.items.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", margin: "0 0 10px 0" }}>Purchased Items</h3>
                <ul style={{ margin: 0, paddingLeft: 20, color: "#334155", fontSize: 14, lineHeight: 1.6 }}>
                  {analysis.items.map((it, i) => (
                    <li key={i}>{typeof it === "string" ? it : `${it.name || it.description} — ${it.price || it.amount}`}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 6. ASSIGNMENT BRIEF SECTION */}
            {analysis.requirements && analysis.requirements.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", margin: "0 0 10px 0" }}>Key Requirements</h3>
                <ul style={{ margin: 0, paddingLeft: 20, color: "#334155", fontSize: 14, lineHeight: 1.6 }}>
                  {analysis.requirements.map((req, i) => (
                    <li key={i} style={{ marginBottom: 4 }}>{req}</li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.deadline && (
              <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: 14, marginBottom: 20, color: "#1d4ed8", fontSize: 14 }}>
                <strong>📅 Deadline:</strong> {analysis.deadline}
              </div>
            )}
            {analysis.grading_criteria && (
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", margin: "0 0 10px 0" }}>Grading Criteria</h3>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#334155" }}>
                  {Array.isArray(analysis.grading_criteria) ? analysis.grading_criteria.join(", ") : analysis.grading_criteria}
                </p>
              </div>
            )}

            {/* COMMON / FALLBACK SECTIONS */}
            {analysis.missing_sections && analysis.missing_sections.length > 0 && (
              <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <h3 style={{ color: "#b45309", margin: "0 0 8px 0", fontSize: 15 }}>⚠️ Missing Sections</h3>
                <ul style={{ margin: 0, paddingLeft: 20, color: "#92400e", fontSize: 14, lineHeight: 1.6 }}>
                  {analysis.missing_sections.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.improvement_suggestions && analysis.improvement_suggestions.length > 0 && (
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: 16 }}>
                <h3 style={{ color: "#15803d", margin: "0 0 8px 0", fontSize: 15 }}>💡 Improvement Suggestions</h3>
                <ul style={{ margin: 0, paddingLeft: 20, color: "#166534", fontSize: 14, lineHeight: 1.6 }}>
                  {analysis.improvement_suggestions.map((item, i) => (
                    <li key={i} style={{ marginBottom: 4 }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* View: Parsing Error Fallback */}
        {activeTab === "analysis" && analysis && analysis.parse_error && (
          <div style={{ background: "#ffffff", border: "1px solid #fecaca", borderRadius: 16, padding: 24 }}>
            <h3 style={{ color: "#dc2626", margin: "0 0 12px 0", fontSize: 16 }}>
              Analysis Result (Raw Text - JSON Parsing Failed)
            </h3>
            <pre
              style={{
                whiteSpace: "pre-wrap",
                background: "#fef2f2",
                padding: 16,
                borderRadius: 10,
                fontSize: 13,
                color: "#7f1d1d",
              }}
            >
              {analysis.raw_response}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}