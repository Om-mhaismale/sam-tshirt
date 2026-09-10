"use client";

import { InstagramMedia } from "@/lib/instagram";
import Image from "next/image";
import { useState } from "react";

interface InstagramGalleryProps {
  media: InstagramMedia[];
}

export default function InstagramGallery({ media }: InstagramGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<InstagramMedia | null>(
    null
  );

  if (media.length === 0) {
    return null;
  }

  return (
    <>
      <section className="mb-16">
        <h2 className="text-2xl font-light tracking-tight text-black mb-6">
          From Instagram
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedImage(item)}
              className="relative aspect-square overflow-hidden bg-zinc-100 hover:opacity-90 transition-opacity group"
            >
              <img
                src={item.media_url}
                alt={item.caption?.slice(0, 100) || "Instagram post"}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            </button>
          ))}
        </div>
      </section>

      {/* Modal for selected image */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-white rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 z-10 bg-white/90 hover:bg-white rounded-full p-2 transition-colors"
              aria-label="Close"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <div className="flex flex-col md:flex-row">
              <div className="relative md:w-2/3 bg-black flex items-center justify-center">
                <img
                  src={selectedImage.media_url}
                  alt={selectedImage.caption || "Instagram post"}
                  className="max-h-[80vh] w-auto object-contain"
                />
              </div>
              <div className="md:w-1/3 p-6 max-h-[80vh] overflow-y-auto">
                <p className="text-sm text-zinc-600 mb-4">
                  {selectedImage.caption || "No caption"}
                </p>
                <a
                  href={selectedImage.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 transition-colors"
                >
                  View on Instagram
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-4 h-4 ml-1"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                    />
                  </svg>
                </a>
                <p className="text-xs text-zinc-400 mt-4">
                  {new Date(selectedImage.timestamp).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
