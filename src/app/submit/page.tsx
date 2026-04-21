"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TierBadge } from "@/components/whack/tier-badge";
import { AI_MODELS } from "@/lib/scoring";
import { Upload, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

export default function SubmitPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [promptWords, setPromptWords] = useState("");
  const [aiModel, setAiModel] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const wordCount = promptWords.trim() ? promptWords.trim().split(/\s+/).length : 0;
  const isValid = promptWords.trim() && aiModel && file && wordCount <= 10;

  const wordColour =
    wordCount === 0 ? "text-slate-500" :
    wordCount <= 2 ? "text-amber-400" :
    wordCount <= 5 ? "text-green-400" :
    wordCount <= 7 ? "text-yellow-400" :
    wordCount <= 10 ? "text-orange-400" :
    "text-red-500";

  const handleFile = useCallback((f: File) => {
    if (f.size > 5 * 1024 * 1024) {
      setError("File too large. Maximum 5MB.");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError("");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleSubmit = async () => {
    if (!isValid || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      // Upload screenshot
      const formData = new FormData();
      formData.append("file", file!);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        throw new Error(err.error || "Upload failed");
      }
      const { url: screenshotUrl } = await uploadRes.json();

      // Create whack
      const whackRes = await fetch("/api/whacks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promptWords: promptWords.trim(), aiModel, screenshotUrl, description }),
      });
      if (!whackRes.ok) {
        const err = await whackRes.json();
        throw new Error(err.error || "Submission failed");
      }
      const whack = await whackRes.json();
      router.push(`/whack/${whack.id}`);
    } catch (e: any) {
      setError(e.message);
      setSubmitting(false);
    }
  };

  if (!session) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
        <h1 className="text-2xl font-bold text-white">Sign in to submit a Whack</h1>
        <Button onClick={() => signIn()} className="bg-indigo-600 hover:bg-indigo-700">
          Sign in
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="mb-2 font-[family-name:var(--font-heading)] text-3xl font-bold text-white">
          Submit a Whack
        </h1>
        <p className="mb-8 text-slate-400">
          Enter the fewest words that produced the most comprehensive AI response.
        </p>

        {/* Prompt words input */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Your prompt words
          </label>
          <div className="relative">
            <Input
              value={promptWords}
              onChange={(e) => setPromptWords(e.target.value)}
              placeholder='e.g. "quantum consciousness"'
              className="bg-[#1A1A2E] border-white/10 font-mono text-lg text-white placeholder:text-slate-600 pr-24 h-14"
              autoFocus
            />
            <div className={`absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 ${wordColour}`}>
              <span className="font-mono text-sm font-bold">
                {wordCount}/10
              </span>
              {wordCount > 0 && wordCount <= 10 && <TierBadge wordCount={wordCount} />}
              {wordCount > 10 && (
                <span className="text-xs font-bold text-red-500">INVALID</span>
              )}
            </div>
          </div>
        </div>

        {/* AI Model */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-slate-300">
            AI model used
          </label>
          <select
            value={aiModel}
            onChange={(e) => setAiModel(e.target.value)}
            className="h-11 w-full rounded-md border border-white/10 bg-[#1A1A2E] px-3 text-white"
          >
            <option value="">Select model...</option>
            {AI_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} {m.vendor ? `(${m.vendor})` : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Screenshot upload */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Screenshot proof
          </label>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className={`flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors ${
              preview
                ? "border-indigo-500/30 bg-indigo-500/5"
                : "border-white/10 bg-[#1A1A2E] hover:border-indigo-500/30"
            }`}
            onClick={() => document.getElementById("file-input")?.click()}
          >
            {preview ? (
              <div className="relative w-full p-4">
                <img src={preview} alt="Screenshot preview" className="mx-auto max-h-64 rounded-lg object-contain" />
                <p className="mt-2 text-center text-xs text-slate-400">Click or drop to replace</p>
              </div>
            ) : (
              <>
                <Upload size={32} className="mb-2 text-slate-500" />
                <p className="text-sm text-slate-400">Drop screenshot here or click to upload</p>
                <p className="text-xs text-slate-600">PNG, JPG, WebP, GIF - Max 5MB</p>
              </>
            )}
            <input
              id="file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </div>
        </div>

        {/* Description (optional) */}
        <div className="mb-8">
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Description <span className="text-slate-600">(optional)</span>
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What made this response so comprehensive?"
            className="bg-[#1A1A2E] border-white/10 text-white placeholder:text-slate-600"
            rows={3}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={!isValid || submitting}
          className="w-full bg-indigo-600 py-6 text-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 size={20} className="mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Whack"
          )}
        </Button>
      </motion.div>
    </div>
  );
}
