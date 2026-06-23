"use client";
import { useState } from "react";
import { api } from "@/lib/api";

interface Message { role: "user" | "assistant"; content: string; sources?: any[]; confidence?: number; diagram?: string; }

export function useChat(sessionId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function sendMessage(question: string) {
    const userMsg: Message = { role: "user", content: question };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    try {
      const res = await api.post("/api/tutor/ask", { question, session_id: sessionId });
      const { answer, sources, confidence, diagram } = res.data;
      setMessages(prev => [...prev, {
        role: "assistant",
        content: answer,
        sources,
        confidence,
        diagram,
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Sorry, I encountered an error retrieving from your textbooks. Please try again.",
      }]);
    } finally {
      setIsLoading(false);
    }
  }

  return { messages, isLoading, sendMessage };
}
