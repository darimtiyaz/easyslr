"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileSpreadsheet, Loader2, XCircle } from "lucide-react";

type PreviewRow = {
  rowNumber: number;
  title?: string;
  errors: string[];
  warnings: string[];
};

type PreviewResponse = {
  rows: PreviewRow[];
  summary: { total: number; valid: number; invalid: number };
};

type CommitResponse = {
  inserted: number;
  skipped: number;
  invalid: number;
};

export function ImportForm({ projectId }: { projectId: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [commit, setCommit] = useState<CommitResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function upload(mode: "preview" | "commit") {
    if (!file) return;
    setLoading(true);
    setError(null);
    setCommit(null);
    const formData = new FormData();
    formData.set("file", file);
    const response = await fetch(`/api/projects/${projectId}/import?mode=${mode}`, {
      method: "POST",
      body: formData
    });
    const body = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(body.error ?? "Import failed.");
      return;
    }

    if (mode === "preview") setPreview(body);
    else setCommit(body);
  }

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-line bg-mist px-6 py-10 text-center hover:border-teal">
        <FileSpreadsheet className="h-10 w-10 text-teal" />
        <span className="mt-3 text-sm font-semibold text-ink">{file ? file.name : "Choose an Excel file"}</span>
        <span className="mt-1 text-xs text-slate-500">.xlsx or .xls</span>
        <input
          type="file"
          accept=".xlsx,.xls"
          className="sr-only"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setPreview(null);
            setCommit(null);
            setError(null);
          }}
        />
      </label>

      {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!file || loading}
          onClick={() => upload("preview")}
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Preview rows
        </button>
        <button
          type="button"
          disabled={!file || loading || !preview || preview.summary.valid === 0}
          onClick={() => upload("commit")}
          className="focus-ring inline-flex items-center gap-2 rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          Import valid rows
        </button>
      </div>

      {preview ? (
        <section className="rounded-lg border border-line">
          <div className="grid gap-3 border-b border-line bg-[#eef3f8] p-4 text-sm sm:grid-cols-3">
            <span>Total: {preview.summary.total}</span>
            <span>Valid: {preview.summary.valid}</span>
            <span>Invalid: {preview.summary.invalid}</span>
          </div>
          <div className="max-h-[460px] overflow-auto">
            <table className="min-w-full divide-y divide-line text-sm">
              <thead className="bg-white text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Row</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-white">
                {preview.rows.map((row) => (
                  <tr key={row.rowNumber}>
                    <td className="px-4 py-3">{row.rowNumber}</td>
                    <td className="max-w-xl px-4 py-3">{row.title ?? "Untitled row"}</td>
                    <td className="px-4 py-3">
                      {row.errors.length > 0 ? (
                        <span className="inline-flex items-center gap-1 text-red-700">
                          <XCircle className="h-4 w-4" />
                          {row.errors.join(" ")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-teal">
                          <CheckCircle2 className="h-4 w-4" />
                          {row.warnings.length > 0 ? row.warnings.join(" ") : "Ready"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {commit ? (
        <div className="rounded-md bg-teal/10 p-4 text-sm text-teal">
          Imported {commit.inserted} articles. Skipped {commit.skipped} existing duplicates and {commit.invalid} invalid rows.{" "}
          <Link href={`/projects/${projectId}`} className="font-semibold underline">
            Return to table
          </Link>
        </div>
      ) : null}
    </div>
  );
}
