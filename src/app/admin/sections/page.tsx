"use client";

import React, { useEffect, useState } from "react";
import { SITE_SECTIONS, SiteSectionConfig } from "@/data/siteSections";
import { Image as ImageIcon, Save, RotateCcw, CheckCircle2, AlertCircle, Upload } from "lucide-react";

export default function AdminSectionsPage() {
  const [savedImages, setSavedImages] = useState<Record<string, string>>({});
  const [draftImages, setDraftImages] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSections = async () => {
      try {
        const res = await fetch("/api/sections");
        const data = await res.json();
        const remote = data.sections || {};
        setSavedImages(remote);

        const initialDrafts: Record<string, string> = {};
        for (const sec of SITE_SECTIONS) {
          initialDrafts[sec.key] = remote[sec.key] || sec.defaultImage;
        }
        setDraftImages(initialDrafts);
      } catch {
        const fallbackDrafts: Record<string, string> = {};
        for (const sec of SITE_SECTIONS) {
          fallbackDrafts[sec.key] = sec.defaultImage;
        }
        setDraftImages(fallbackDrafts);
      } finally {
        setIsLoading(false);
      }
    };
    loadSections();
  }, []);

  const handleSave = async (sec: SiteSectionConfig) => {
    const url = (draftImages[sec.key] || "").trim();
    if (!url) return;

    setSavingKey(sec.key);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/sections", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section_key: sec.key, image_url: url }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save section image.");
      }
      setSavedImages((prev) => ({ ...prev, [sec.key]: url }));
      setStatusMsg({ type: "success", text: `Saved "${sec.label}" successfully.` });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error saving image.";
      setStatusMsg({ type: "error", text: message });
    } finally {
      setSavingKey(null);
    }
  };

  const handleReset = (sec: SiteSectionConfig) => {
    setDraftImages((prev) => ({ ...prev, [sec.key]: sec.defaultImage }));
  };

  const handleFileUpload = async (sec: SiteSectionConfig, file: File | undefined) => {
    if (!file) return;
    setUploadingKey(sec.key);
    setStatusMsg(null);

    // Show immediate local preview in exact section dimensions
    const previewUrl = URL.createObjectURL(file);
    setDraftImages((prev) => ({ ...prev, [sec.key]: previewUrl }));

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("section_key", sec.key);

      const res = await fetch("/api/sections", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload image.");
      }

      setDraftImages((prev) => ({ ...prev, [sec.key]: data.url }));
      setSavedImages((prev) => ({ ...prev, [sec.key]: data.url }));
      setStatusMsg({
        type: "success",
        text: `Uploaded & saved "${sec.label}" to Supabase successfully.`,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error uploading image.";
      setStatusMsg({ type: "error", text: message });
    } finally {
      setUploadingKey(null);
      URL.revokeObjectURL(previewUrl);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#D7D0C3] pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#B89B68] font-semibold">
            Atelier Visuals
          </p>
          <h1
            className="text-2xl sm:text-3xl text-[#17212D] font-normal"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            Section Image Manager
          </h1>
          <p className="text-xs text-[#344354] mt-1">
            Update any website section image below and preview it in its exact live dimensions before saving.
          </p>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 border text-xs flex items-center gap-2 ${
            statusMsg.type === "success"
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : "bg-red-50 border-red-300 text-red-900"
          }`}
        >
          {statusMsg.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-16 text-center text-xs text-[#344354]">Loading section configurations...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {SITE_SECTIONS.map((sec) => {
            const currentUrl = draftImages[sec.key] || sec.defaultImage;
            const isModified = currentUrl !== (savedImages[sec.key] || sec.defaultImage);

            return (
              <div
                key={sec.key}
                className="bg-[#F4F0E8] border border-[#D7D0C3] p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#B89B68] font-semibold">
                        {sec.group}
                      </span>
                      <h2 className="text-sm font-semibold text-[#17212D]">{sec.label}</h2>
                    </div>
                    <span className="text-[10px] font-mono bg-[#17212D] text-[#F4F0E8] px-2 py-0.5 shrink-0">
                      {sec.dimensions}
                    </span>
                  </div>

                  {/* Exact-Dimension Live Preview */}
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-wider text-[#344354] font-medium flex items-center gap-1">
                      <ImageIcon size={12} className="text-[#B89B68]" />
                      <span>Live Dimension Preview ({sec.dimensions})</span>
                    </p>
                    <div
                      className={`relative w-full ${sec.aspectClass} max-h-64 bg-[#D7D0C3]/30 border border-[#D7D0C3] overflow-hidden`}
                    >
                      <img
                        src={currentUrl}
                        alt={sec.label}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#D7D0C3]/60">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-[10px] uppercase tracking-wider text-[#17212D] font-medium">
                      Image URL or Upload File
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-wider bg-[#B89B68]/15 text-[#17212D] border border-[#B89B68]/50 hover:bg-[#B89B68] hover:text-[#F4F0E8] transition-colors cursor-pointer font-medium">
                      <Upload size={12} />
                      <span>{uploadingKey === sec.key ? "Uploading..." : "Choose From Computer"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingKey === sec.key}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          handleFileUpload(sec, file);
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    value={currentUrl}
                    onChange={(e) =>
                      setDraftImages((prev) => ({ ...prev, [sec.key]: e.target.value }))
                    }
                    placeholder="https://..."
                    className="w-full bg-white border border-[#D7D0C3] px-3 py-2 text-xs text-[#17212D] focus:outline-none focus:border-[#B89B68]"
                  />

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleReset(sec)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-wider border border-[#D7D0C3] text-[#344354] hover:border-[#17212D] hover:text-[#17212D] transition-colors cursor-pointer"
                    >
                      <RotateCcw size={13} />
                      <span>Reset Default</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave(sec)}
                      disabled={savingKey === sec.key}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-[11px] uppercase tracking-wider bg-[#17212D] text-[#F4F0E8] hover:bg-[#B89B68] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Save size={13} />
                      <span>
                        {savingKey === sec.key
                          ? "Saving..."
                          : isModified
                          ? "Save Changes"
                          : "Save Image"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
