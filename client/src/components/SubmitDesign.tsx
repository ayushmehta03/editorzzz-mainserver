"use client";

import { useEffect, useState } from "react";
import { submitDesign, trackSubmissionState, updateSubmission } from "@/lib/api";
import { Upload, CheckCircle2, ImageIcon, RefreshCw, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { uploadSubmissions } from "@/lib/cloudinary";

export default function SubmitDesign({ tournamentId, mediaType }: any) {
  // DEBUG: log what id this component actually receives on each render
  console.log("SubmitDesign received id:", tournamentId, typeof tournamentId);

  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [checkingState, setCheckingState] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [existingMediaUrl, setExistingMediaUrl] = useState("");

  const [isUpdating, setIsUpdating] = useState(false);
  const [updateFile, setUpdateFile] = useState<File | null>(null);
  const [updatePreview, setUpdatePreview] = useState("");
  const [isSavingUpdate, setIsSavingUpdate] = useState(false);

  const MAX_FILE_SIZE = 50 * 1024 * 1024;

  useEffect(() => {
    let active = true;

    async function checkState() {
      try {
        setCheckingState(true);

        // Safety timeout: if the request hangs for any reason, stop showing
        // the loading state after 8s instead of forever.
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("TIMEOUT")), 8000)
        );

        const res: any = await Promise.race([
          trackSubmissionState(tournamentId),
          timeoutPromise,
        ]);

        if (!active) return;
        setIsSubmitted(!!res.is_submitted);
        setExistingMediaUrl(res.media_url || "");
      } catch (err) {
        console.error("trackSubmissionState failed:", err);
        if (active) setIsSubmitted(false);
      } finally {
        // Always clear loading state regardless of `active`, so a stale
        setCheckingState(false);
      }
    }

    if (tournamentId) checkState();
    else setCheckingState(false);

    return () => {
      active = false;
    };
  }, [tournamentId]);

  async function handleSubmit() {
    if (!tournamentId || tournamentId === "undefined") {
      toast.error("TOURNAMENT NOT LOADED YET — TRY AGAIN");
      console.error("SubmitDesign: id is invalid at submit time:", tournamentId);
      return;
    }
    if (!title || !file) return toast.error("MISSING TITLE OR FILE");
    if (file.size > MAX_FILE_SIZE) return toast.error("FILE EXCEEDS 50 MB LIMIT");

    try {
      setIsSubmitting(true);
      const uploadedURL = await uploadSubmissions(file);
      await submitDesign(tournamentId, { title, media_url: uploadedURL });
      toast.success("SUBMISSION LOCKED IN");
      setTitle("");
      setFile(null);
      setPreview("");
      setIsSubmitted(true);
      setExistingMediaUrl(uploadedURL);
    } catch (err: any) {
      toast.error(err.message || "SUBMISSION FAILED");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > MAX_FILE_SIZE) {
      toast.error("FILE EXCEEDS 50 MB LIMIT");
      e.target.value = "";
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  function handleUpdateFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > MAX_FILE_SIZE) {
      toast.error("FILE EXCEEDS 50 MB LIMIT");
      e.target.value = "";
      return;
    }
    setUpdateFile(selected);
    setUpdatePreview(URL.createObjectURL(selected));
  }

  function cancelUpdate() {
    setIsUpdating(false);
    setUpdateFile(null);
    setUpdatePreview("");
  }

  async function handleSaveUpdate() {
    if (!updateFile) return toast.error("CHOOSE A NEW FILE FIRST");
    if (updateFile.size > MAX_FILE_SIZE) return toast.error("FILE EXCEEDS 50 MB LIMIT");

    try {
      setIsSavingUpdate(true);
      const newUploadedURL = await uploadSubmissions(updateFile);
      await updateSubmission(tournamentId, newUploadedURL);
      toast.success("SUBMISSION UPDATED");
      setExistingMediaUrl(newUploadedURL);
      cancelUpdate();
    } catch (err: any) {
      toast.error(err.message || "UPDATE FAILED");
    } finally {
      setIsSavingUpdate(false);
    }
  }

  const isVideo = (url: string) =>
    /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url) || (file?.type.startsWith("video") ?? false);

  if (checkingState) {
    return (
      <div
        style={{
          background: "#f0ede8",
          border: "3px solid #111111",
          fontFamily: "'Space Mono', monospace",
          padding: "32px 24px",
          textAlign: "center",
        }}
      >
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 900,
            fontSize: "12px",
            textTransform: "uppercase",
            letterSpacing: "0.12em",
            color: "#555555",
          }}
        >
          CHECKING SUBMISSION STATUS...
        </span>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div
        style={{
          background: "#f0ede8",
          border: "3px solid #111111",
          fontFamily: "'Space Mono', monospace",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "#111111",
            color: "#f0ede8",
            padding: "14px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "3px solid #111111",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <CheckCircle2 size={18} strokeWidth={3} color="#aaffaa" />
            <span
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 900,
                fontSize: "16px",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              Your Frame Is In
            </span>
          </div>
          <span
            style={{
              fontSize: "9px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              background: "#fafac8",
              color: "#111111",
              padding: "4px 10px",
              border: "1.5px solid #fafac8",
            }}
          >
            Submitted
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: "24px" }}>
          {/* Current submission preview */}
          <div
            style={{
              border: "2px solid #111111",
              background: "#ffffff",
              overflow: "hidden",
              marginBottom: "16px",
            }}
          >
            {isVideo(existingMediaUrl) ? (
              <video
                src={existingMediaUrl}
                controls
                style={{ width: "100%", maxHeight: "280px", objectFit: "cover", display: "block" }}
              />
            ) : (
              <img
                src={existingMediaUrl}
                alt="Your submission"
                style={{ width: "100%", maxHeight: "280px", objectFit: "cover", display: "block" }}
              />
            )}
          </div>

          {!isUpdating ? (
            <button
              onClick={() => setIsUpdating(true)}
              style={{
                width: "100%",
                padding: "14px",
                background: "#ffffff",
                color: "#111111",
                border: "2px solid #111111",
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 900,
                fontSize: "13px",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "none",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "#111111";
                (e.currentTarget as HTMLButtonElement).style.color = "#f0ede8";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "#ffffff";
                (e.currentTarget as HTMLButtonElement).style.color = "#111111";
              }}
            >
              <Pencil size={15} strokeWidth={3} />
              Update Submission
            </button>
          ) : (
            <div style={{ borderTop: "2px solid #111111", paddingTop: "16px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "12px",
                }}
              >
                <span
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 900,
                    fontSize: "12px",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: "#111111",
                  }}
                >
                  Replace With New File
                </span>
                <button
                  onClick={cancelUpdate}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    color: "#555555",
                  }}
                >
                  <X size={16} strokeWidth={3} />
                </button>
              </div>

              <label style={{ cursor: "pointer", display: "block" }}>
                <div
                  style={{
                    border: "2px dashed #111111",
                    marginBottom: "16px",
                    background: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: "8px",
                    minHeight: "160px",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {updatePreview ? (
                    updateFile?.type.startsWith("video") ? (
                      <video
                        src={updatePreview}
                        controls
                        style={{ maxHeight: "200px", width: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <img
                        src={updatePreview}
                        alt="New preview"
                        style={{ maxHeight: "200px", width: "100%", objectFit: "cover" }}
                      />
                    )
                  ) : (
                    <>
                      <ImageIcon size={28} strokeWidth={2.5} color="#555555" />
                      <span
                        style={{
                          fontFamily: "'Space Grotesk', sans-serif",
                          fontWeight: 900,
                          fontSize: "12px",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: "#111111",
                        }}
                      >
                        Click to Upload New File
                      </span>
                      <span
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          fontSize: "10px",
                          color: "#888888",
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        Image or Video • Max 50 MB
                      </span>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*,video/*"
                  style={{ display: "none" }}
                  onChange={handleUpdateFileChange}
                />
              </label>

              <button
                onClick={handleSaveUpdate}
                disabled={isSavingUpdate || !updateFile}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: isSavingUpdate || !updateFile ? "#555555" : "#111111",
                  color: "#f0ede8",
                  border: "2px solid #111111",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 900,
                  fontSize: "13px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  cursor: isSavingUpdate || !updateFile ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  transition: "none",
                }}
                onMouseEnter={(e) => {
                  if (!isSavingUpdate && updateFile) {
                    (e.currentTarget as HTMLButtonElement).style.background = "#f0ede8";
                    (e.currentTarget as HTMLButtonElement).style.color = "#111111";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSavingUpdate && updateFile) {
                    (e.currentTarget as HTMLButtonElement).style.background = "#111111";
                    (e.currentTarget as HTMLButtonElement).style.color = "#f0ede8";
                  }
                }}
                onMouseDown={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform = "translate(2px, 2px)";
                }}
                onMouseUp={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform = "translate(0, 0)";
                }}
              >
                <RefreshCw size={16} strokeWidth={3} />
                {isSavingUpdate ? "Updating..." : "Save Update"}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── NO SUBMISSION YET — SHOW SUBMIT FORM ────────────────────────── */
  return (
    <div
      style={{
        background: "#f0ede8",
        border: "3px solid #111111",
        fontFamily: "'Space Mono', monospace",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "#111111",
          color: "#f0ede8",
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "3px solid #111111",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Upload size={18} strokeWidth={3} />
          <span
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 900,
              fontSize: "16px",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Submit Your Frame
          </span>
        </div>
        <span
          style={{
            fontSize: "9px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.12em",
            color: "#555555",
          }}
        >
          Max 50 MB
        </span>
      </div>

      {/* No submissions yet notice */}
      <div
        style={{
          padding: "14px 24px",
          borderBottom: "2px solid #111111",
          background: "#fafac8",
        }}
      >
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: "11px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "#111111",
          }}
        >
          No submissions yet — be the first to lock one in.
        </span>
      </div>

      {/* Body */}
      <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "0" }}>

        {/* Title Input */}
        <div style={{ borderBottom: "2px solid #111111", marginBottom: "0" }}>
          <input
            style={{
              width: "100%",
              background: "#ffffff",
              border: "none",
              borderBottom: "2px solid #111111",
              padding: "14px 16px",
              fontFamily: "'Space Mono', monospace",
              fontSize: "13px",
              fontWeight: 700,
              color: "#111111",
              outline: "none",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              boxSizing: "border-box",
            }}
            onFocus={(e) => (e.target.style.background = "#fafac8")}
            onBlur={(e) => (e.target.style.background = "#ffffff")}
            placeholder="PROJECT TITLE"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* File Upload */}
        <label style={{ cursor: "pointer", display: "block" }}>
          <div
            style={{
              border: "2px dashed #111111",
              margin: "16px 0",
              background: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              gap: "8px",
              minHeight: "160px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {preview ? (
              file?.type.startsWith("video") ? (
                <video
                  src={preview}
                  controls
                  style={{ maxHeight: "200px", width: "100%", objectFit: "cover" }}
                />
              ) : (
                <img
                  src={preview}
                  alt="Preview"
                  style={{ maxHeight: "200px", width: "100%", objectFit: "cover" }}
                />
              )
            ) : (
              <>
                <ImageIcon size={28} strokeWidth={2.5} color="#555555" />
                <span
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 900,
                    fontSize: "12px",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: "#111111",
                  }}
                >
                  Click to Upload
                </span>
                <span
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: "10px",
                    color: "#888888",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  Image or Video • Max 50 MB
                </span>
              </>
            )}
          </div>
          <input
            type="file"
            accept="image/*,video/*"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </label>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting || !file || !title}
          style={{
            width: "100%",
            padding: "14px",
            background: isSubmitting || !file || !title ? "#555555" : "#111111",
            color: "#f0ede8",
            border: "2px solid #111111",
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 900,
            fontSize: "13px",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            cursor: isSubmitting || !file || !title ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "none",
          }}
          onMouseEnter={(e) => {
            if (!isSubmitting && file && title) {
              (e.currentTarget as HTMLButtonElement).style.background = "#f0ede8";
              (e.currentTarget as HTMLButtonElement).style.color = "#111111";
            }
          }}
          onMouseLeave={(e) => {
            if (!isSubmitting && file && title) {
              (e.currentTarget as HTMLButtonElement).style.background = "#111111";
              (e.currentTarget as HTMLButtonElement).style.color = "#f0ede8";
            }
          }}
          onMouseDown={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = "translate(2px, 2px)";
          }}
          onMouseUp={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = "translate(0, 0)";
          }}
        >
          <CheckCircle2 size={16} strokeWidth={3} />
          {isSubmitting ? "Submitting..." : "Submit"}
        </button>

      </div>
    </div>
  );
}