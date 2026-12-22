"use client";

import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressCarImage } from "@/lib/image-compress";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface UploadedCarImage {
  image_url: string;
  sort_order: number;
}

export interface CarImageUploaderProps {
  carId?: string;
  images: UploadedCarImage[];
  coverImageUrl: string | null;
  onChange: (nextImages: UploadedCarImage[], nextCover: string | null) => void;
  onTrackRemovedUrl: (url: string) => void;
}

/**
 * Drag-and-drop multi-image uploader with client-side WebP compression/resizing,
 * drag or button reordering, cover photo selection, and deletion.
 */
export function CarImageUploader({
  carId,
  images,
  coverImageUrl,
  onChange,
  onTrackRemovedUrl,
}: CarImageUploaderProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  async function processAndUploadFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) {
      toast({
        variant: "error",
        title: "Unsupported files",
        description: "Please select valid image files (JPG, PNG, WebP, AVIF).",
      });
      return;
    }

    setUploadingCount(files.length);
    const supabase = createClient();
    const folder = carId || `draft-${Date.now()}`;
    const uploadedUrls: string[] = [];
    let totalSavedKb = 0;

    try {
      for (const file of files) {
        const compressed = await compressCarImage(file);
        totalSavedKb += Math.max(
          0,
          Math.round((compressed.originalBytes - compressed.compressedBytes) / 1024)
        );

        const uniquePath = `cars/${folder}/${crypto.randomUUID()}-${compressed.fileName}`;
        const { error: uploadError } = await supabase.storage
          .from("car-images")
          .upload(uniquePath, compressed.blob, {
            contentType: compressed.contentType,
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: publicData } = supabase.storage
          .from("car-images")
          .getPublicUrl(uniquePath);

        uploadedUrls.push(publicData.publicUrl);
      }

      const nextImages: UploadedCarImage[] = [
        ...images,
        ...uploadedUrls.map((url, idx) => ({
          image_url: url,
          sort_order: images.length + idx,
        })),
      ].map((img, i) => ({ ...img, sort_order: i }));

      const nextCover = coverImageUrl || nextImages[0]?.image_url || null;
      onChange(nextImages, nextCover);

      toast({
        variant: "success",
        title: `Uploaded ${uploadedUrls.length} ${uploadedUrls.length === 1 ? "photo" : "photos"}`,
        description:
          totalSavedKb > 0
            ? `Automatically resized & compressed (saved ~${totalSavedKb} KB).`
            : "Resized and optimized for fast mobile loading.",
      });
    } catch (err) {
      toast({
        variant: "error",
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Could not upload images.",
      });
    } finally {
      setUploadingCount(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleDropZoneDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files?.length) {
      processAndUploadFiles(e.dataTransfer.files);
    }
  }

  function moveImage(fromIndex: number, toIndex: number) {
    if (toIndex < 0 || toIndex >= images.length || fromIndex === toIndex) return;
    const copy = [...images];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    const reindexed = copy.map((img, idx) => ({ ...img, sort_order: idx }));
    onChange(reindexed, coverImageUrl);
  }

  function removeImage(index: number) {
    const target = images[index];
    if (!target) return;

    onTrackRemovedUrl(target.image_url);
    const remaining = images
      .filter((_, idx) => idx !== index)
      .map((img, idx) => ({ ...img, sort_order: idx }));

    const nextCover =
      coverImageUrl === target.image_url
        ? remaining[0]?.image_url ?? null
        : coverImageUrl;

    onChange(remaining, nextCover);
  }

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDropZoneDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 border-2 border-dashed p-6 sm:p-8 text-center cursor-pointer transition-colors",
          isDraggingOver
            ? "border-brand-red bg-brand-red/5"
            : "border-brand-black/25 bg-brand-gray/60 hover:border-brand-red hover:bg-brand-gray"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              processAndUploadFiles(e.target.files);
            }
          }}
        />
        {uploadingCount > 0 ? (
          <>
            <Loader2 className="h-8 w-8 animate-spin text-brand-red" />
            <p className="font-display text-lg font-bold italic uppercase text-brand-black">
              Compressing &amp; uploading {uploadingCount} photo(s)...
            </p>
          </>
        ) : (
          <>
            <UploadCloud className="h-8 w-8 text-brand-red" />
            <p className="font-display text-lg font-bold italic uppercase text-brand-black">
              Drag &amp; drop car photos here, or click to browse
            </p>
            <p className="text-xs text-brand-muted">
              Photos are automatically resized (max 1600px) and compressed to WebP for fast
              mobile loading in The Gambia.
            </p>
          </>
        )}
      </div>

      {/* Uploaded images grid */}
      {images.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img, idx) => {
            const isCover =
              coverImageUrl === img.image_url || (!coverImageUrl && idx === 0);

            return (
              <div
                key={`${img.image_url}-${idx}`}
                draggable
                onDragStart={() => setDraggedIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedIndex !== null && draggedIndex !== idx) {
                    moveImage(draggedIndex, idx);
                  }
                  setDraggedIndex(null);
                }}
                onDragEnd={() => setDraggedIndex(null)}
                className={cn(
                  "group relative border bg-brand-white overflow-hidden transition-shadow",
                  isCover
                    ? "border-brand-red ring-2 ring-brand-red/30"
                    : "border-brand-gray-border",
                  draggedIndex === idx && "opacity-50"
                )}
              >
                <div className="relative aspect-[16/10] bg-brand-gray">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.image_url}
                    alt={`Vehicle photo ${idx + 1}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute left-2 top-2 bg-brand-black/80 px-2 py-0.5 text-[11px] font-bold text-brand-white">
                    #{idx + 1}
                  </span>
                  {isCover && (
                    <span className="clip-slant-sm absolute right-2 top-2 bg-brand-red px-2.5 py-0.5 font-display text-xs font-bold italic uppercase text-brand-white">
                      Cover Photo
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-brand-gray-border bg-brand-white p-2.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(idx, idx - 1)}
                      title="Move earlier"
                      className="inline-flex h-8 w-8 items-center justify-center border border-brand-black/20 text-brand-black hover:border-brand-black disabled:opacity-35"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => moveImage(idx, idx + 1)}
                      title="Move later"
                      className="inline-flex h-8 w-8 items-center justify-center border border-brand-black/20 text-brand-black hover:border-brand-black disabled:opacity-35"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!isCover && (
                      <button
                        type="button"
                        onClick={() => onChange(images, img.image_url)}
                        className="inline-flex items-center gap-1 border border-brand-black/20 px-2 py-1 text-xs font-semibold text-brand-black hover:border-brand-red hover:text-brand-red"
                      >
                        <Star className="h-3 w-3" />
                        Set Cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      title="Remove photo"
                      className="inline-flex h-8 w-8 items-center justify-center border border-brand-black/20 text-brand-black hover:border-brand-red hover:bg-brand-red hover:text-brand-white transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-2 text-xs text-brand-muted">
          <ImagePlus className="h-4 w-4" />
          <span>No photos uploaded yet. Add at least one photo for best visibility.</span>
        </div>
      )}
    </div>
  );
}
