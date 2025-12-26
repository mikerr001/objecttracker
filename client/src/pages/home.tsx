import { useEffect, useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import * as tf from "@tensorflow/tfjs";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import { useTargetItems, useUpdateTargetItem } from "@/hooks/use-items";
import { Navigation } from "@/components/navigation";
import { HUDOverlay } from "@/components/hud-overlay";
import { DetectionPanel } from "@/components/detection-panel";
import { Loader2, AlertTriangle, EyeOff } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { TargetItem } from "@shared/schema";

// CONSTANTS
const DETECTION_INTERVAL = 500; // ms
const SPEECH_THROTTLE = 5000; // ms
const REFERENCE_HEIGHT_CONSTANT = 5000; // arbitrary unit for mock distance

export default function HomePage() {
  // State
  const webcamRef = useRef<Webcam>(null);
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [detections, setDetections] = useState<cocoSsd.DetectedObject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [videoConstraints, setVideoConstraints] = useState({ facingMode: "environment" });
  
  // Data & Mutations
  const { data: targetItems } = useTargetItems();
  const updateItem = useUpdateTargetItem();

  // Local tracking for throttle/logic
  const lastSpeechTime = useRef<Map<string, number>>(new Map());
  const activeDetectionsRef = useRef<Map<number, { bearing: number; distance: number }>>(new Map());
  const [localActiveLocations, setLocalActiveLocations] = useState<Map<number, { bearing: number; distance: number }>>(new Map());

  // 1. Load Model
  useEffect(() => {
    const loadModel = async () => {
      try {
        await tf.ready();
        const loadedModel = await cocoSsd.load();
        setModel(loadedModel);
        setIsLoading(false);
        console.log("Model loaded successfully");
      } catch (err) {
        console.error("Failed to load model", err);
        toast({
          title: "System Error",
          description: "Neural network initialization failed.",
          variant: "destructive"
        });
        setIsLoading(false);
      }
    };
    loadModel();
  }, []);

  // 2. Detection Loop
  const runDetection = useCallback(async () => {
    if (
      model &&
      webcamRef.current &&
      webcamRef.current.video &&
      webcamRef.current.video.readyState === 4
    ) {
      const video = webcamRef.current.video;
      const { videoWidth, videoHeight } = video;

      // Detect objects
      const results = await model.detect(video);
      setDetections(results);

      // Process Logic
      processDetections(results, videoWidth, videoHeight);
    }
  }, [model, targetItems]);

  useEffect(() => {
    const intervalId = setInterval(runDetection, DETECTION_INTERVAL);
    return () => clearInterval(intervalId);
  }, [runDetection]);

  // 3. Process Logic (Bearing, Distance, Alert, Update)
  const processDetections = (
    results: cocoSsd.DetectedObject[], 
    width: number, 
    height: number
  ) => {
    if (!targetItems) return;

    const screenCenterX = width / 2;
    const FOV = 60; // degrees, assume standard phone cam

    // Identify which known targets are currently seen
    const matchedTargets: TargetItem[] = [];

    results.forEach(det => {
      const target = targetItems.find(t => t.name.toLowerCase() === det.class.toLowerCase());
      if (target) {
        matchedTargets.push(target);
        
        const [x, y, w, h] = det.bbox;
        const objectCenterX = x + w / 2;
        
        // Math
        const bearing = ((objectCenterX - screenCenterX) / width) * FOV;
        const heightPercent = (h / height) * 100;
        const distance = REFERENCE_HEIGHT_CONSTANT / (heightPercent || 1);

        // Update local ref for UI immediately
        activeDetectionsRef.current.set(target.id, { bearing, distance });
        
        // Update DB if it hasn't been updated recently (debounce slightly to save reqs)
        // Or just update every time for "lastSeenAt" accuracy
        if (!target.isFound || (Date.now() - new Date(target.lastSeenAt || 0).getTime() > 2000)) {
           updateItem.mutate({
             id: target.id,
             isFound: true,
             lastSeenAt: new Date(),
             lastLocation: { bearing, distance }
           });
        }

        // Voice Feedback
        const now = Date.now();
        const lastSpoken = lastSpeechTime.current.get(target.name) || 0;
        
        if (now - lastSpoken > SPEECH_THROTTLE) {
          const direction = bearing > 5 ? "right" : bearing < -5 ? "left" : "ahead";
          const msg = `Target ${target.name} detected, ${Math.abs(Math.round(bearing))} degrees ${direction}`;
          speak(msg);
          lastSpeechTime.current.set(target.name, now);
        }
      }
    });

    // Update state for React re-render of panel
    setLocalActiveLocations(new Map(activeDetectionsRef.current));
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.2; // slightly faster, more robotic
      utterance.pitch = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="h-screen w-screen bg-black overflow-hidden relative font-mono">
      {/* 1. Camera Layer */}
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4">
             <Loader2 className="w-12 h-12 text-primary animate-spin" />
             <p className="text-primary text-xs uppercase tracking-widest animate-pulse">Initializing Vision Systems...</p>
          </div>
        ) : (
          <Webcam
            ref={webcamRef}
            audio={false}
            className="w-full h-full object-cover"
            videoConstraints={videoConstraints}
            onUserMediaError={(err) => console.error("Webcam Error:", err)}
          />
        )}
      </div>

      {/* 2. HUD Scanline Overlay - CSS Effect */}
      <div className="absolute inset-0 pointer-events-none z-10 scanline opacity-20" />
      <div className="absolute inset-0 pointer-events-none z-10 bg-[radial-gradient(circle_at_center,transparent_50%,rgba(0,0,0,0.6)_100%)]" />

      {/* 3. HUD Logic Overlay (Boxes) */}
      {!isLoading && webcamRef.current?.video && (
        <HUDOverlay 
          detections={detections}
          targetItems={targetItems || []}
          videoWidth={webcamRef.current.video.videoWidth || 1}
          videoHeight={webcamRef.current.video.videoHeight || 1}
        />
      )}

      {/* 4. Top Header Status */}
      <div className="absolute top-0 left-0 right-0 p-4 z-20 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent">
         <div>
            <h1 className="text-primary font-display font-bold text-xl tracking-tighter">O.D.T. SYS</h1>
            <div className="flex items-center gap-2 mt-1">
               <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-500' : 'bg-green-500 shadow-[0_0_8px_#22c55e]'}`} />
               <span className="text-[10px] text-white/70 tracking-widest">{isLoading ? 'BOOTING' : 'ONLINE'}</span>
            </div>
         </div>
         <div className="text-right">
            <div className="text-[10px] text-primary/60 border border-primary/30 px-2 py-1 bg-black/40">
               OBJ: {detections.length} | TGT: {targetItems?.length || 0}
            </div>
         </div>
      </div>

      {/* 5. Warning for No Camera Access */}
      {!isLoading && !webcamRef.current?.state.hasUserMedia && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/90">
          <div className="text-center p-6 border border-destructive/50 rounded-lg max-w-sm">
             <EyeOff className="w-12 h-12 text-destructive mx-auto mb-4" />
             <h3 className="text-destructive text-xl font-bold mb-2">OPTICAL SENSORS OFFLINE</h3>
             <p className="text-muted-foreground text-sm">Camera access denied or unavailable. Check permission settings.</p>
          </div>
        </div>
      )}

      {/* 6. Active Detection Panel (Bottom Sheet) */}
      <DetectionPanel 
        detectedItems={detections.map(d => d.class.toLowerCase())}
        lastLocations={localActiveLocations}
        allTargets={targetItems || []}
      />

      <Navigation />
    </div>
  );
}
