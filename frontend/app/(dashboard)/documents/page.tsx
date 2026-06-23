"use client";
import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import { UploadCloud, FileText, CheckCircle2, XCircle, Loader2, Trash2 } from "lucide-react";

interface DocRecord {
  id: string;
  name: string;
  status: "uploading" | "processing" | "indexed" | "failed";
  file_size: number;
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<DocRecord[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const uploadFile = async (file: File) => {
    setUploading(true);
    const placeholder: DocRecord = {
      id: `temp-${Date.now()}`,
      name: file.name,
      status: "uploading",
      file_size: file.size,
    };
    setDocs((prev) => [placeholder, ...prev]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/api/documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setDocs((prev) =>
        prev.map((d) =>
          d.id === placeholder.id
            ? { ...d, id: res.data.document_id, status: "processing" }
            : d
        )
      );
    } catch {
      setDocs((prev) =>
        prev.map((d) => (d.id === placeholder.id ? { ...d, status: "failed" } : d))
      );
    } finally {
      setUploading(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    Array.from(e.dataTransfer.files).forEach(uploadFile);
  }, []);

  const statusIcon = (status: DocRecord["status"]) => {
    if (status === "indexed") return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    if (status === "failed") return <XCircle className="w-4 h-4 text-red-500" />;
    return <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />;
  };

  const statusLabel: Record<DocRecord["status"], string> = {
    uploading: "Uploading…",
    processing: "Processing & Indexing…",
    indexed: "Ready",
    failed: "Failed",
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">📂 Documents</h1>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-2xl p-12 flex flex-col items-center gap-3 transition cursor-pointer ${
          dragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white hover:bg-gray-50"
        }`}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <UploadCloud className={`w-12 h-12 ${dragging ? "text-blue-500" : "text-gray-400"}`} />
        <p className="font-semibold text-gray-700">Drop PDF files here or click to browse</p>
        <p className="text-sm text-gray-400">Supports PDF, PPTX, DOCX — up to 50 MB</p>
        <input
          id="file-input"
          type="file"
          accept=".pdf,.pptx,.docx"
          multiple
          className="hidden"
          onChange={(e) => Array.from(e.target.files || []).forEach(uploadFile)}
        />
      </div>

      {/* Document list */}
      {docs.length > 0 && (
        <div className="mt-6 space-y-3">
          <h2 className="font-semibold text-gray-700">Uploaded Documents</h2>
          {docs.map((doc) => (
            <div key={doc.id} className="bg-white border rounded-xl px-4 py-3 flex items-center gap-3 shadow-sm">
              <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{doc.name}</p>
                <p className="text-xs text-gray-400">{(doc.file_size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                {statusIcon(doc.status)}
                <span>{statusLabel[doc.status]}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
