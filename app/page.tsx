"use client";

import React, { useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

export default function Page() {
  const [file, setFile] = useState<File | null>(null);
  const [docId, setDocId] = useState("");
  const [mode, setMode] = useState("summary");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [responseText, setResponseText] = useState("");

  const uploadPDF = async () => {
    if (!file) return alert("Select a PDF file first.");

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!data?.id) {
        setResponseText("Upload failed: Invalid server response");
      } else {
        setDocId(data.id);
        setResponseText("Uploaded successfully ✔");
      }
    } catch (err: any) {
      setResponseText("Upload failed: " + err.message);
    }

    setLoading(false);
  };

  const askAgent = async () => {
    if (!docId) return alert("Upload a PDF first.");

    setLoading(true);
    setResponseText("");

    const endpoint = mode === "verify" ? "verify" : "ask";

    const payload = {
      id: docId,
      question:
        query.trim() ||
        (mode === "verify"
          ? "Verify the claims in this document."
          : "Give a medium-length summary."),
    };

    try {
      const res = await fetch(`${API_BASE}/api/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const text = await res.text();
        setResponseText("Server returned non-JSON:\n\n" + text);
      } else {
        const data = await res.json();

        setResponseText(
          data.report ||
            data.answer ||
            data.result ||
            JSON.stringify(data, null, 2)
        );
      }
    } catch (err: any) {
      setResponseText("Error: " + err.message);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen py-10 px-5 animate-fadeIn">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* HEADER */}
        <div className="text-center animate-slideUp">
          <h1 className="text-4xl font-bold text-purple-300">
            Synapse Dashboard
          </h1>
          <p className="text-gray-400 text-sm -mt-1">
            Upload • Analyze • Verify • Extract Insights
          </p>
        </div>

        {/* Upload */}
        <div className="glass-card animate-slideUp">
          <h2 className="card-title">📄 Upload PDF</h2>

          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="input-box"
          />

          <button
            onClick={uploadPDF}
            disabled={loading}
            className="neon-button mt-3"
          >
            {loading ? "Uploading..." : "Upload PDF"}
          </button>

          {file && (
            <p className="text-sm text-gray-400 mt-2 text-center">
              Selected: {file.name}
            </p>
          )}
        </div>

        {/* Mode */}
        <div className="glass-card animate-slideUp">
          <h2 className="card-title">⚙ Mode</h2>

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="select-box"
          >
            <option value="summary">Summary</option>
            <option value="skills">Skills</option>
            <option value="experience">Experience</option>
            <option value="education">Education</option>
            <option value="qa">Q&A</option>
            <option value="verify">Verify Claims</option>
          </select>
        </div>

        {/* Document ID */}
        <div className="glass-card animate-slideUp">
          <p className="card-title">🆔 Document ID</p>
          <input
            className="input-box"
            value={docId}
            onChange={(e) => setDocId(e.target.value)}
          />
        </div>

        {/* Question */}
        <div className="glass-card animate-slideUp">
          <p className="card-title">
            {mode === "verify" ? "🔍 What to verify?" : "💬 Ask something"}
          </p>
          <textarea
            className="input-box"
            rows={3}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* Submit */}
        <button
          onClick={askAgent}
          disabled={loading}
          className="neon-button text-lg py-3"
        >
          {loading ? "Processing..." : "Submit"}
        </button>

        {/* Response */}
        <div className="glass-card animate-slideUp">
          <h2 className="card-title">📘 Response</h2>

          {responseText ? (
            <pre className="input-box whitespace-pre-wrap">
              {responseText}
            </pre>
          ) : (
            <p className="text-sm text-gray-400">No response yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
