import { TargetItem } from "@shared/schema";
import { Radar, ChevronUp, Activity } from "lucide-react";
import { motion } from "framer-motion";

interface DetectionPanelProps {
  detectedItems: string[];
  lastLocations: Map<number, { bearing: number; distance: number }>;
  allTargets: TargetItem[];
}

export function DetectionPanel({ detectedItems, lastLocations, allTargets }: DetectionPanelProps) {
  // Find full target objects for detected names
  const activeTargets = allTargets.filter(t => detectedItems.includes(t.name.toLowerCase()));
  
  // Sort by most recently detected logic could go here if we tracked timestamps locally for frame-to-frame

  if (activeTargets.length === 0) {
    return (
      <div className="absolute bottom-20 left-4 right-4 pointer-events-none">
         <div className="flex items-center justify-between px-4 py-2 bg-black/60 backdrop-blur-md border border-primary/20 rounded-lg">
            <div className="flex items-center text-primary/50 gap-2">
               <Activity className="w-4 h-4 animate-pulse" />
               <span className="text-xs uppercase tracking-widest">Scanning Area...</span>
            </div>
            <span className="text-[10px] font-mono text-primary/30">SYS.NORMAL</span>
         </div>
      </div>
    );
  }

  return (
    <div className="absolute bottom-20 left-4 right-4 flex flex-col gap-2 pointer-events-none">
      <div className="flex justify-between items-end px-2">
         <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <Radar className="w-4 h-4 animate-spin-slow" />
            Active Signals ({activeTargets.length})
         </h3>
      </div>
      
      <div className="grid gap-2 max-h-[30vh] overflow-y-auto pr-2 pointer-events-auto">
        {activeTargets.map(target => {
           // We might want to pass dynamic calculation instead of stored DB value if we want live updates in panel
           // For now, let's assume the parent updates the DB or passes realtime props.
           // Using a fallback for display.
           const bearing = lastLocations.get(target.id)?.bearing ?? 0;
           const distance = lastLocations.get(target.id)?.distance ?? 0;

           return (
             <motion.div
               key={target.id}
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, scale: 0.9 }}
               className="bg-black/80 backdrop-blur-xl border-l-4 border-secondary p-3 rounded-r-lg shadow-lg flex justify-between items-center group"
             >
               <div>
                 <div className="flex items-center gap-2">
                   <h4 className="text-secondary font-bold uppercase tracking-wider text-sm">{target.name}</h4>
                   <span className="px-1.5 py-0.5 rounded bg-secondary/20 text-secondary text-[10px] font-mono border border-secondary/30">
                     DETECTED
                   </span>
                 </div>
                 {target.description && (
                   <p className="text-[10px] text-muted-foreground mt-1 truncate max-w-[200px]">{target.description}</p>
                 )}
               </div>
               
               <div className="text-right font-mono text-xs">
                 <div className="text-primary">BRG <span className="text-white">{Math.round(bearing)}°</span></div>
                 <div className="text-primary/70">DST <span className="text-white/70">{Math.round(distance)}m</span></div>
               </div>
             </motion.div>
           );
        })}
      </div>
    </div>
  );
}
