"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function CaptureClient({ userId }: { userId: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "reading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    const dataUrl = await fileToDataUrl(file);
    setPreview(dataUrl);
    setStatus("reading");

    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, imageDataUrl: dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Extraction failed");
      }
      router.push(`/prescription/${data.prescription.id}`);
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  return (
    <main className="flex flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <Link href="/" className="text-slate-400">
          ←
        </Link>
        <h1 className="text-lg font-semibold">Scan prescription</h1>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
        {preview ? (
          <img
            src={preview}
            alt="Prescription preview"
            className="max-h-72 w-full rounded-2xl border border-slate-200 object-contain"
          />
        ) : (
          <div className="flex h-72 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
            <span className="text-4xl">📄</span>
            <p className="text-sm">Take a clear photo of the prescription</p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        {status === "reading" ? (
          <div className="flex flex-col items-center gap-2 text-brand">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
            <p className="text-sm">Reading the prescription…</p>
          </div>
        ) : (
          <button
            onClick={() => inputRef.current?.click()}
            className="w-full rounded-2xl bg-brand px-5 py-4 text-base font-semibold text-white shadow-sm transition active:scale-[0.99]"
          >
            {preview ? "Retake photo" : "📷 Open camera"}
          </button>
        )}

        {error && (
          <p className="rounded-xl bg-danger-light px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
