"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { Loader2, Calendar } from "lucide-react";

export default function PlannerPage() {
  const [examDate, setExamDate] = useState("");
  const [dailyHours, setDailyHours] = useState(4);
  const [weakTopics, setWeakTopics] = useState("");
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!examDate) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/api/planner/generate", {
        exam_date: examDate,
        daily_hours: dailyHours,
        weak_topics: weakTopics.split(",").map((t) => t.trim()).filter(Boolean),
      });
      setPlan(res.data.plan);
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to generate plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">📅 Study Planner</h1>

      {!plan && (
        <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Exam Date</label>
            <input type="date" className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Daily Study Hours: <strong>{dailyHours}h</strong></label>
            <input type="range" min={1} max={12} value={dailyHours} onChange={(e) => setDailyHours(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Weak Topics (comma-separated)</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="e.g. Vascular Access, Anticoagulation, CRRT" value={weakTopics} onChange={(e) => setWeakTopics(e.target.value)} />
          </div>
          <button onClick={generate} disabled={loading || !examDate} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Calendar className="w-4 h-4" /> Generate Plan</>}
          </button>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      )}

      {plan && (
        <div className="bg-white border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-800">Your Study Schedule</h2>
            <button onClick={() => setPlan(null)} className="text-sm text-blue-600 hover:underline">Regenerate</button>
          </div>
          <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
            {JSON.stringify(plan, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
