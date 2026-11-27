// src/hooks/use-image-previews.ts
"use client";

// Holds the File objects a user picked, plus a blob: URL to preview each
// one.
//
// The revoke in the cleanup matters. Every createObjectURL pins its file in
// memory until the URL is revoked, so a form where someone swaps photos
// five times would hold five files forever.
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const DEFAULT_MAX_FILES = 5;
const MAX_BYTES = 5 * 1024 * 1024;

// maxFiles: a bus has a gallery of five, a route has one hero shot.
export function useImagePreviews(maxFiles: number = DEFAULT_MAX_FILES) {
  const [files, setFiles] = useState<File[]>([]);

  // Derived, not stored. Computing the URLs in a useMemo and storing them
  // with setState inside an effect would do the same job in two renders
  // instead of one.
  const previews = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files]
  );

  // The revoke still has to be an effect, because it is cleanup rather than
  // rendering. Every createObjectURL pins its file in memory until the URL
  // is revoked, so a form where somebody swaps photos five times would
  // otherwise hold all five files for the life of the page.
  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const onFilesSelected = useCallback(
    (selected: FileList | null): void => {
      if (!selected) return;

      const list = Array.from(selected);

      // Reject here as well as on the server. The server is the real guard,
      // but telling someone their 8 MB photo is too big BEFORE they wait
      // for an upload is the difference between a form and a trap.
      const tooBig = list.find((file) => file.size > MAX_BYTES);
      if (tooBig) {
        toast.error(`${tooBig.name} is over 5 MB`);
        return;
      }

      if (list.length > maxFiles) {
        toast.error(
          maxFiles === 1
            ? "Choose one photo"
            : `Choose up to ${maxFiles} photos`
        );
        return;
      }

      setFiles(list);
    },
    [maxFiles]
  );

  const clearPreviews = useCallback((): void => {
    setFiles([]);
  }, []);

  return { files, previews, onFilesSelected, clearPreviews, maxFiles };
}
