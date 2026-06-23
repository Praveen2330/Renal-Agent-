"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { Loader2, BookOpen, AlignLeft, GraduationCap } from "lucide-react";

const MODES = [
  { key: "beginner", label: "Beginner", icon: BookOpen, desc: "Simple language, all terms defined" },
  { key: "detailed", label: "Detailed", icon: AlignLeft, desc: "Full explanations and mechanisms" },
  { key: "exam", label: "Exam Focus", icon: GraduationCap, desc: "Key facts, tables, high-yield points" },
] as const;

export default function NotesPage() {
  const [topic, setTopic] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [mode, setMode] = useState<"beginner" | "detailed" | "exam">("detailed");
  const [noteContent, setNoteContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateNote = async () => {
    if (!topic.trim() || !documentId.trim()) return;
    setLoading(true);
    setError("");
    setNoteContent("");
    try {
      const res = await api.post("/api/notes/generate", { topic, document_id: documentId, mode });
      setNoteContent(res.data.content);
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to generate notes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">📝 Notes Generator</h1>

      {/* Mode selector */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {MODES.map(({ key, label, icon: Icon, desc }) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            className={`border rounded-xl p-4 text-left transition ${
              mode === key ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white hover:bg-gray-50"
            }`}
          >
            <Icon className={`w-5 h-5 mb-1 ${mode === key ? "text-blue-600" : "text-gray-400"}`} />
            <p className={`font-semibold text-sm ${mode === key ? "text-blue-700" : "text-gray-700"}`}>{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="space-y-3 bg-white border rounded-2xl p-5 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Document ID</label>
          <input
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Paste the document_id returned after upload"
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
          <input
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="e.g. Dialysis membrane principles"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>
        <button
          onClick={generateNote}
          disabled={loading || !topic.trim() || !documentId.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Generate Notes"}
        </button>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>

      {/* Result */}
      {noteContent && (
        <div className="mt-6 bg-white border rounded-2xl p-6 shadow-sm">
          <h2 className="font-semibold text-gray-700 mb-3">Generated Notes — <span className="capitalize text-blue-600">{mode}</span></h2>
          <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-sans">{noteContent}</pre>
        </div>
      )}
    </div>
  );
}
