"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";

interface ProductImageGalleryProps {
  imageUrl: string;
  title: string;
}

export function ProductImageGallery({ imageUrl, title }: ProductImageGalleryProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  // Prevent scrolling on body when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      setIsZoomed(false); // Reset zoom when closing
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  const toggleZoom = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsZoomed(!isZoomed);
  };

  return (
    <>
      {/* Thumbnail / Normal View */}
      <div 
        className="relative aspect-square bg-muted rounded-md overflow-hidden border border-border group cursor-zoom-in"
        onClick={() => setIsModalOpen(true)}
      >
        <Image 
          src={imageUrl} 
          alt={title} 
          fill 
          className="object-cover transition-transform duration-300 group-hover:scale-105" 
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
          <div className="bg-white/80 p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm backdrop-blur-sm">
            <Maximize2 className="h-6 w-6 text-foreground" />
          </div>
        </div>
      </div>

      {/* Full Screen Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          {/* Controls */}
          <div className="absolute top-4 right-4 z-[110] flex gap-3">
            <button 
              onClick={toggleZoom}
              className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-colors"
              aria-label={isZoomed ? "Zoom Out" : "Zoom In"}
            >
              {isZoomed ? <ZoomOut className="h-6 w-6" /> : <ZoomIn className="h-6 w-6" />}
            </button>
            <button 
              onClick={() => setIsModalOpen(false)}
              className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-colors"
              aria-label="Close"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Image Container with Scroll support when zoomed */}
          <div 
            className={`w-full h-full flex items-center justify-center overflow-auto ${isZoomed ? 'cursor-zoom-out items-start justify-start' : 'cursor-zoom-in'}`}
            style={{ WebkitOverflowScrolling: 'touch' }}
            onClick={toggleZoom}
          >
            <div 
              className="relative transition-all duration-300 ease-in-out origin-center"
              style={{
                width: isZoomed ? '250vw' : '100%',
                height: isZoomed ? '250vh' : '100%',
                maxWidth: isZoomed ? 'none' : '100%',
                maxHeight: isZoomed ? 'none' : '100%',
              }}
            >
              <Image
                src={imageUrl}
                alt={title}
                fill
                className={`object-contain transition-transform duration-500 ${isZoomed ? "scale-150 cursor-zoom-out" : "scale-100 cursor-zoom-in"}`}
                onClick={handleImageClick}
                sizes="100vw"
                priority
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
