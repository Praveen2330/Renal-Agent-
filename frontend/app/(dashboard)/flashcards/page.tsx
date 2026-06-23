"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { Loader2, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

interface Card {
  question: string;
  answer: string;
  difficulty: "easy" | "medium" | "hard";
}

const DIFF_COLORS: Record<string, string> = {
  easy: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  hard: "bg-red-100 text-red-700",
};

export default function FlashcardsPage() {
  const [documentId, setDocumentId] = useState("");
  const [subject, setSubject] = useState("");
  const [cards, setCards] = useState<Card[]>([]);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!documentId.trim() || !subject.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/api/flashcards/generate", { document_id: documentId, subject });
      setCards(res.data.cards);
      setCurrent(0);
      setFlipped(false);
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to generate flashcards.");
    } finally {
      setLoading(false);
    }
  };

  const card = cards[current];

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">🃏 Flashcards</h1>

      {/* Generator form */}
      {cards.length === 0 && (
        <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Document ID</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={documentId} onChange={(e) => setDocumentId(e.target.value)} placeholder="document_id from upload" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Hemodialysis" />
          </div>
          <button onClick={generate} disabled={loading || !documentId.trim() || !subject.trim()} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Generate 15 Flashcards"}
          </button>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      )}

      {/* Card viewer */}
      {cards.length > 0 && card && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">{current + 1} / {cards.length}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${DIFF_COLORS[card.difficulty] || DIFF_COLORS.medium}`}>{card.difficulty}</span>
            <button onClick={() => { setCards([]); setCurrent(0); }} className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
              <RotateCcw className="w-3 h-3" /> New set
            </button>
          </div>

          {/* Flip card */}
          <div className="cursor-pointer" onClick={() => setFlipped(!flipped)}>
            <div className={`bg-white border-2 rounded-2xl p-10 min-h-[240px] flex flex-col items-center justify-center text-center shadow-md transition-all ${flipped ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
              <p className="text-xs uppercase tracking-wider text-gray-400 mb-3">{flipped ? "Answer" : "Question"}</p>
              <p className="text-lg font-medium text-gray-800">{flipped ? card.answer : card.question}</p>
              <p className="text-xs text-gray-400 mt-6">Click to {flipped ? "see question" : "reveal answer"}</p>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-3 mt-4">
            <button onClick={() => { setCurrent(Math.max(0, current - 1)); setFlipped(false); }} disabled={current === 0} className="flex-1 border rounded-xl py-2.5 flex items-center justify-center gap-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition">
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button onClick={() => { setCurrent(Math.min(cards.length - 1, current + 1)); setFlipped(false); }} disabled={current === cards.length - 1} className="flex-1 bg-blue-600 text-white rounded-xl py-2.5 flex items-center justify-center gap-2 text-sm hover:bg-blue-700 disabled:opacity-40 transition">
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
