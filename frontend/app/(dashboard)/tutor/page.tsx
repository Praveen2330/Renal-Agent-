"use client";
import { useState, useRef, useEffect } from "react";
import { useChat } from "@/hooks/useChat";
import { ChatMessage } from "@/components/tutor/ChatMessage";
import { Send, Loader2 } from "lucide-react";

export default function TutorPage() {
  const sessionId = "default-session";
  const { messages, isLoading, sendMessage } = useChat(sessionId);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const q = input;
    setInput("");
    await sendMessage(q);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <h1 className="text-2xl font-bold mb-4 text-gray-800">🤖 AI Tutor</h1>

      {/* Chat area */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
            <span className="text-5xl">📚</span>
            <p className="text-lg font-medium">Ask anything about Renal Dialysis</p>
            <p className="text-sm">Answers are sourced exclusively from your uploaded textbooks.</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <ChatMessage key={i} {...msg} />
        ))}
        {isLoading && (
          <div className="flex gap-2 items-center text-gray-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            Searching your textbooks…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="mt-3 flex gap-2">
        <input
          className="flex-1 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="e.g. Explain the principles of hemodialysis…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-3 rounded-xl flex items-center gap-2 text-sm font-medium transition"
        >
          <Send className="w-4 h-4" />
          Ask
        </button>
      </div>
    </div>
  );
}
