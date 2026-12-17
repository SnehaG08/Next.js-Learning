"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ListFilesResponse, UploadedFile } from "../types/upload";

const maxBytes = 5 * 1024 * 1024;

export default function HomePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function loadFiles(): Promise<void> {
    try {
      const response = await fetch("/api/files", { cache: "no-store" });
      if (!response.ok) throw new Error("Failed to fetch uploaded files.");
      const data: ListFilesResponse = await response.json();
      setFiles(data.files);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot load files.");
    } finally {
      setIsLoadingList(false);
    }
  }

  useEffect(() => {
    void loadFiles();
  }, []);

  async function handleUpload(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!selectedFile) {
      setError("Choose one PNG, JPG, or PDF file first.");
      return;
    }
    if (selectedFile.size > maxBytes) {
      setError("This file exceeds the 5 MiB limit.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    setIsUploading(true);
    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const result: { message?: string; error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      setMessage("Uploaded successfully! Check the saved name below.");
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = "";
      await loadFiles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDelete(id: string): Promise<void> {
    if (!window.confirm("Delete the stored file AND its MongoDB record?")) return;
    setError("");
    setMessage("");
    setDeletingId(id);
    try {
      const response = await fetch(`/api/files/${id}`, { method: "DELETE" });
      const result: { message?: string; error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error || "Delete failed.");
      setMessage("File and metadata deleted.");
      await loadFiles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  }

  function readableSize(bytes: number): string {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return (
    <main className="shell">
      <header className="header">
        <div className="brand"><span className="brand-mark">M</span> MULTER / CLASSROOM</div>
        <span className="header-chip">Next.js · TypeScript · MongoDB</span>
      </header>

      <section className="hero">
        <p className="eyebrow">PRACTICAL LESSON 01</p>
        <h1>Understand every step<br />of a <span>file upload.</span></h1>
        <p className="hero-copy">Upload a file, see its original name, inspect its generated storage name, then open or delete it. Learn what Express, Multer, disk storage and MongoDB each do.</p>
      </section>

      <section className="columns">
        <div className="panel upload-panel">
          <div className="panel-heading"><span className="step">01</span><h2>Upload a file</h2></div>
          <p className="panel-hint">Allowed: PNG, JPG/JPEG, PDF. Maximum 5 MiB.</p>
          <form onSubmit={(event) => { void handleUpload(event); }}>
            <label className="dropzone" htmlFor="choose-file">
              <span className="upload-icon" aria-hidden="true">↑</span>
              <strong>{selectedFile ? selectedFile.name : "Choose a file to upload"}</strong>
              <small>{selectedFile ? readableSize(selectedFile.size) : "Select from your computer"}</small>
            </label>
            <input
              ref={inputRef}
              id="choose-file"
              className="visually-hidden"
              type="file"
              accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
              onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            />
            <button type="submit" className="primary-button" disabled={isUploading}>
              {isUploading ? "Uploading…" : "Upload using Multer →"}
            </button>
          </form>
          {message && <p role="status" className="notice success">{message}</p>}
          {error && <p role="alert" className="notice error">{error}</p>}
          <div className="process-notes">
            <h3>What's happening behind this button?</h3>
            <div><span>1</span> Browser creates a <code>FormData</code> request</div>
            <div><span>2</span> Express hands the stream to <code>Multer</code></div>
            <div><span>3</span> Multer creates the folder and saves bytes</div>
            <div><span>4</span> Server verifies the file and saves MongoDB metadata</div>
          </div>
        </div>

        <div className="panel file-panel">
          <div className="panel-heading"><span className="step">02</span><h2>Inspect saved files</h2><span className="counter">{files.length} saved</span></div>
          <p className="panel-hint">Every item below came from MongoDB. File contents live on disk.</p>
          {isLoadingList ? <p className="empty">Loading uploaded files…</p> : files.length === 0 ? (
            <div className="empty"><strong>No uploads yet.</strong><p>Upload your first file and inspect the generated name.</p></div>
          ) : (
            <ul className="files">
              {files.map((file) => (
                <li key={file.id} className="file-item">
                  <div className="file-top"><span className="file-symbol">{file.mimeType === "application/pdf" ? "PDF" : "IMG"}</span><div className="file-title"><strong title={file.originalName}>{file.originalName}</strong><small>{readableSize(file.size)} · {new Date(file.createdAt).toLocaleString()}</small></div></div>
                  <dl className="metadata"><dt>Stored name</dt><dd>{file.storedName}</dd><dt>Disk folder</dt><dd>{file.relativePath}</dd></dl>
                  <div className="file-actions"><a href={`/api/files/${file.id}/content`} target="_blank" rel="noopener noreferrer">View file ↗</a><button disabled={deletingId === file.id} onClick={() => { void handleDelete(file.id); }} type="button">{deletingId === file.id ? "Deleting…" : "Delete"}</button></div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <footer className="footer">Learn the code in <code>docs/</code> · Uploaded bytes are stored in <code>private-uploads/</code> · This is a local teaching demo, not a public upload service.</footer>
    </main>
  );
}
