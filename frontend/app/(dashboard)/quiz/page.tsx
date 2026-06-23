"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";

interface Option { label: string; text: string; }
interface Question { question: string; options?: Option[]; correct?: string; explanation?: string; }

export default function QuizPage() {
  const [documentId, setDocumentId] = useState("");
  const [quizType, setQuizType] = useState<"mcq" | "viva" | "case_based">("mcq");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!documentId.trim()) return;
    setLoading(true);
    setError("");
    setSubmitted(false);
    setAnswers({});
    try {
      const res = await api.post("/api/quiz/generate", { document_id: documentId, quiz_type: quizType, difficulty });
      setQuestions(res.data.questions);
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to generate quiz.");
    } finally {
      setLoading(false);
    }
  };

  const score = submitted
    ? questions.filter((q, i) => q.correct && answers[i] === q.correct).length
    : 0;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">🧠 Quiz Generator</h1>

      {/* Config */}
      {questions.length === 0 && (
        <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Document ID</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={documentId} onChange={(e) => setDocumentId(e.target.value)} placeholder="document_id from upload" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quiz Type</label>
            <div className="flex gap-2">
              {(["mcq", "viva", "case_based"] as const).map((t) => (
                <button key={t} onClick={() => setQuizType(t)} className={`flex-1 py-2 rounded-lg text-sm font-medium border transition ${quizType === t ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>{t.replace("_", " ").toUpperCase()}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
            <div className="flex gap-2">
              {(["easy", "medium", "hard"] as const).map((d) => (
                <button key={d} onClick={() => setDifficulty(d)} className={`flex-1 py-2 rounded-lg text-sm font-medium border transition capitalize ${difficulty === d ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>{d}</button>
              ))}
            </div>
          </div>
          <button onClick={generate} disabled={loading || !documentId.trim()} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Generate Quiz"}
          </button>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      )}

      {/* Questions */}
      {questions.length > 0 && (
        <div className="space-y-5">
          {submitted && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-blue-700">{score} / {questions.length}</p>
              <p className="text-sm text-blue-500 mt-1">questions answered correctly</p>
            </div>
          )}

          {questions.map((q, i) => (
            <div key={i} className="bg-white border rounded-2xl p-5 shadow-sm">
              <p className="font-medium text-gray-800 mb-3"><span className="text-blue-600 font-bold">Q{i + 1}.</span> {q.question}</p>
              {q.options?.map((opt) => {
                const selected = answers[i] === opt.label;
                const correct = submitted && opt.label === q.correct;
                const wrong = submitted && selected && opt.label !== q.correct;
                return (
                  <button key={opt.label} onClick={() => !submitted && setAnswers({ ...answers, [i]: opt.label })}
                    className={`w-full text-left px-4 py-2.5 rounded-lg text-sm mb-2 border transition flex items-center gap-2
                      ${correct ? "bg-green-50 border-green-400 text-green-700" : wrong ? "bg-red-50 border-red-400 text-red-700" : selected ? "bg-blue-50 border-blue-400" : "border-gray-200 hover:bg-gray-50"}`}>
                    {submitted && correct && <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />}
                    {submitted && wrong && <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                    <span><strong>{opt.label}.</strong> {opt.text}</span>
                  </button>
                );
              })}
              {submitted && q.explanation && (
                <p className="text-xs text-gray-500 mt-2 bg-gray-50 rounded-lg p-3">💡 {q.explanation}</p>
              )}
            </div>
          ))}

          <div className="flex gap-3">
            {!submitted && (
              <button onClick={() => setSubmitted(true)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl text-sm font-medium transition">Submit Quiz</button>
            )}
            <button onClick={() => { setQuestions([]); setAnswers({}); setSubmitted(false); }} className="flex-1 border rounded-xl py-3 text-sm text-gray-600 hover:bg-gray-50 transition">New Quiz</button>
          </div>
        </div>
      )}
    </div>
  );
}
