import { DiagramRenderer } from "./DiagramRenderer";

interface Source {
  document_name: string;
  page_number: number;
  chunk_content: string;
  similarity_score: number;
}

interface Props {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  confidence?: number;
  diagram?: string;
}

export function ChatMessage({ role, content, sources, confidence, diagram }: Props) {
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <div className="bg-blue-600 text-white rounded-2xl rounded-br-sm px-4 py-2.5 max-w-[80%] text-sm">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 max-w-[90%] mt-4">
      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-medium flex-shrink-0 mt-1">
        AI
      </div>
      <div className="flex-1">
        <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
          {content}
        </div>
        {diagram && <DiagramRenderer diagram={diagram} />}
        {sources && sources.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {sources.map((s, i) => (
              <span key={i} className="text-xs bg-gray-200 px-2 py-1 rounded">Source: {s.document_name} p.{s.page_number}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
