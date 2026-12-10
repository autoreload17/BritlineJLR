"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, TouchEvent } from "react";
import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";

type GalleryState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "loaded"; images: string[] };

export default function CarProjectsPage() {
  const { language, t } = useLanguage();
  const isRu = language === "ru";
  const [gallery, setGallery] = useState<GalleryState>({ status: "loading" });
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const swipeStart = useRef<number | null>(null);
  const images = gallery.status === "loaded" ? gallery.images : [];
  const isGalleryOpen = selectedImageIndex !== null;

  useEffect(() => {
    const controller = new AbortController();

    async function loadGallery() {
      try {
        const response = await fetch("/api/admin/car-projects", { signal: controller.signal });
        if (!response.ok) throw new Error(`Gallery returned status ${response.status}`);

        const projects: unknown = await response.json();
        if (!Array.isArray(projects)) throw new Error("Invalid gallery response");
        const images = projects.flatMap((project: { images?: unknown } | null) => {
          const files = project?.images;
          return Array.isArray(files)
            ? files.filter((file): file is string => typeof file === "string" && file.trim() !== "")
            : [];
        });

        if (!controller.signal.aborted) setGallery({ status: "loaded", images });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Failed to load car projects:", error);
        setGallery({ status: "error" });
      }
    }

    void loadGallery();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isGalleryOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isGalleryOpen]);

  function openGallery(index: number, opener: HTMLButtonElement) {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;

    openerRef.current = opener;
    setSelectedImageIndex(index);
    dialog.showModal();
    closeButtonRef.current?.focus();
  }

  function closeGallery() {
    dialogRef.current?.close();
  }

  function restoreGalleryFocus() {
    setSelectedImageIndex(null);
    openerRef.current?.focus({ preventScroll: true });
    openerRef.current = null;
  }

  function changeImage(step: number) {
    setSelectedImageIndex((current) => {
      if (current === null) return current;
      const next = current + step;
      return next >= 0 && next < images.length ? next : current;
    });
  }

  function handleGalleryKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Tab") {
      const buttons = event.currentTarget.querySelectorAll("button");
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      changeImage(event.key === "ArrowRight" ? 1 : -1);
    }
  }

  function handleSwipeEnd(event: TouchEvent<HTMLDialogElement>) {
    const start = swipeStart.current;
    const end = event.changedTouches[0]?.clientX;
    swipeStart.current = null;
    if (start === null || end === undefined) return;

    const distance = start - end;
    if (Math.abs(distance) > 50) changeImage(distance > 0 ? 1 : -1);
  }

  return (
    <section className="container-padded mx-auto max-w-6xl py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{isRu ? "Проекты" : "Car Projects"}</h1>

      {gallery.status === "loading" ? (
        <div role="status" className="mt-10 flex items-center justify-center py-20">
          <div className="text-center">
            <div className="mb-4 inline-block size-8 animate-spin rounded-full border-4 border-[var(--accent-gold)] border-t-transparent dark:border-emerald-300 dark:border-t-transparent" />
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{t("loading")}</p>
          </div>
        </div>
      ) : gallery.status === "error" ? (
        <p role="alert" className="mt-10 text-center text-zinc-600 dark:text-zinc-400">
          {isRu ? "Не удалось загрузить фотографии. Обновите страницу, чтобы попробовать снова." : "Could not load the photos. Reload the page to try again."}
        </p>
      ) : images.length === 0 ? (
        <p className="mt-10 text-center text-zinc-600 dark:text-zinc-400">{t("galleryComingSoon")}</p>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              aria-haspopup="dialog"
              aria-label={isRu ? `Открыть фото проекта ${index + 1}` : `Open project photo ${index + 1}`}
              onClick={(event) => openGallery(index, event.currentTarget)}
              className="group block w-full cursor-pointer overflow-hidden rounded-xl border border-[var(--border-color)] transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-gold)] dark:focus-visible:outline-emerald-300"
            >
              <span className="relative block aspect-video bg-zinc-100 dark:bg-zinc-800/30">
                <Image
                  src={image}
                  alt=""
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  unoptimized
                />
              </span>
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-label={isRu ? "Галерея проектов" : "Project gallery"}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-black/95 p-4 text-white backdrop:bg-black/50"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeGallery();
        }}
        onClose={restoreGalleryFocus}
        onKeyDown={handleGalleryKeyDown}
        onTouchStart={(event) => {
          swipeStart.current = event.touches.length === 1 ? event.touches[0].clientX : null;
        }}
        onTouchEnd={handleSwipeEnd}
        onTouchCancel={() => { swipeStart.current = null; }}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={closeGallery}
          className="absolute right-4 top-4 z-10 rounded-full bg-black/60 p-2 hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-white"
          aria-label={isRu ? "Закрыть галерею" : "Close gallery"}
        >
          <svg className="size-8 sm:size-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {selectedImageIndex !== null && (
          <>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label={isRu ? "Предыдущее фото" : "Previous photo"}
                  aria-disabled={selectedImageIndex === 0}
                  onClick={() => changeImage(-1)}
                  className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-3 hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-white aria-disabled:opacity-40 sm:left-4 sm:p-4"
                >
                  <svg className="size-6 sm:size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={isRu ? "Следующее фото" : "Next photo"}
                  aria-disabled={selectedImageIndex === images.length - 1}
                  onClick={() => changeImage(1)}
                  className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-3 hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-white aria-disabled:opacity-40 sm:right-4 sm:p-4"
                >
                  <svg className="size-6 sm:size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}

            <div aria-live="polite" className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-sm font-medium tabular-nums sm:text-base">
              {selectedImageIndex + 1} / {images.length}
            </div>

            <div className="relative mx-auto h-full w-full max-w-7xl">
              <Image
                src={images[selectedImageIndex]}
                alt={isRu ? `Фото проекта ${selectedImageIndex + 1}` : `Project photo ${selectedImageIndex + 1}`}
                fill
                className="object-contain p-4 sm:p-8"
                unoptimized
                priority
              />
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
