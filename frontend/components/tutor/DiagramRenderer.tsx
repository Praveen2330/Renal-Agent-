"use client";
import { useEffect, useRef } from "react";
import mermaid from "mermaid";

interface Props { diagram: string; }

export function DiagramRenderer({ diagram }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({ startOnLoad: false, theme: "neutral" });
    if (ref.current) {
      mermaid.render("diagram-" + Date.now(), diagram).then(({ svg }) => {
        ref.current!.innerHTML = svg;
      });
    }
  }, [diagram]);

  return (
    <div
      ref={ref}
      className="bg-gray-50 rounded-lg p-4 my-3 overflow-x-auto border"
    />
  );
}
