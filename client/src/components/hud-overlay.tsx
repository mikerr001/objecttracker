import { useEffect, useRef } from "react";
import { TargetItem } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

interface Detection {
  bbox: [number, number, number, number]; // [x, y, width, height]
  class: string;
  score: number;
}

interface HUDOverlayProps {
  detections: Detection[];
  targetItems: TargetItem[];
  videoWidth: number;
  videoHeight: number;
}

export function HUDOverlay({ detections, targetItems, videoWidth, videoHeight }: HUDOverlayProps) {
  // Filter detections to only show those that match our target list
  const relevantDetections = detections.filter(d => 
    targetItems.some(t => t.name.toLowerCase() === d.class.toLowerCase())
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
      {/* Decorative HUD Elements */}
      <div className="absolute top-4 left-4 w-32 h-32 border-l-2 border-t-2 border-primary/30 rounded-tl-xl" />
      <div className="absolute top-4 right-4 w-32 h-32 border-r-2 border-t-2 border-primary/30 rounded-tr-xl" />
      <div className="absolute bottom-20 left-4 w-32 h-32 border-l-2 border-b-2 border-primary/30 rounded-bl-xl" />
      <div className="absolute bottom-20 right-4 w-32 h-32 border-r-2 border-b-2 border-primary/30 rounded-br-xl" />
      
      {/* Center Crosshair */}
      <div className="absolute inset-0 flex items-center justify-center opacity-30">
        <div className="w-12 h-12 border border-primary rounded-full flex items-center justify-center">
          <div className="w-1 h-1 bg-primary rounded-full animate-pulse" />
        </div>
        <div className="absolute w-full h-[1px] bg-primary/20" />
        <div className="absolute h-full w-[1px] bg-primary/20" />
      </div>

      <AnimatePresence>
        {relevantDetections.map((detection, index) => {
          // Calculate relative positions for responsive rendering
          // Note: react-webcam usually renders video to fit container, check aspect ratio
          // This assumes the container matches the video dimensions or is handled via CSS aspect-ratio
          
          const x = (detection.bbox[0] / videoWidth) * 100;
          const y = (detection.bbox[1] / videoHeight) * 100;
          const width = (detection.bbox[2] / videoWidth) * 100;
          const height = (detection.bbox[3] / videoHeight) * 100;
          
          const target = targetItems.find(t => t.name.toLowerCase() === detection.class.toLowerCase());

          // Distance calculation (mock)
          const distance = Math.round(5000 / (height || 1));

          return (
            <motion.div
              key={`${detection.class}-${index}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${width}%`,
                height: `${height}%`,
              }}
              className="absolute border-2 border-secondary shadow-[0_0_15px_rgba(255,0,255,0.4)] bg-secondary/10 backdrop-blur-sm"
            >
              {/* Corner Accents */}
              <div className="absolute -top-1 -left-1 w-2 h-2 bg-secondary" />
              <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-secondary" />

              {/* Label Tag */}
              <div className="absolute -top-8 left-0 flex items-center space-x-2">
                <div className="bg-secondary text-secondary-foreground text-xs font-bold px-2 py-1 uppercase tracking-wider">
                  {detection.class}
                </div>
                <div className="bg-black/80 text-secondary text-xs font-mono px-2 py-1 border border-secondary">
                  {Math.round(detection.score * 100)}%
                </div>
              </div>

              {/* Data Overlay */}
              <div className="absolute top-0 -right-24 w-20 flex flex-col space-y-1">
                <div className="text-[10px] text-secondary font-mono bg-black/50 px-1 border-l-2 border-secondary">
                  DST: {distance}m
                </div>
                {target?.lastLocation?.bearing && (
                  <div className="text-[10px] text-primary font-mono bg-black/50 px-1 border-l-2 border-primary">
                    BRG: {Math.round(target.lastLocation.bearing)}°
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
