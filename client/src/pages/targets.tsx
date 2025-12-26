import { useTargetItems, useDeleteTargetItem, useUpdateTargetItem } from "@/hooks/use-items";
import { Navigation } from "@/components/navigation";
import { TargetDialog } from "@/components/target-dialog";
import { Trash2, Radio, Crosshair, MapPin, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";

export default function TargetsPage() {
  const { data: targets, isLoading } = useTargetItems();
  const deleteMutation = useDeleteTargetItem();
  const updateMutation = useUpdateTargetItem();

  // Sort: Found items first, then by creation
  const sortedTargets = targets?.slice().sort((a, b) => {
    if (a.isFound === b.isFound) return 0;
    return a.isFound ? -1 : 1;
  });

  return (
    <div className="min-h-screen pb-24 bg-background relative overflow-hidden">
      {/* Background Grids */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />

      <header className="pt-12 px-6 pb-6 sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display text-primary uppercase tracking-widest text-glow">
              Target List
            </h1>
            <p className="text-xs font-mono text-muted-foreground mt-1">
              SYSTEM STATUS: {isLoading ? "SYNCING..." : "ONLINE"}
            </p>
          </div>
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_10px_var(--primary)]" />
        </div>
      </header>

      <main className="px-4 py-4 space-y-4">
        {isLoading ? (
           <div className="flex flex-col items-center justify-center h-64 space-y-4">
             <div className="relative">
               <div className="w-12 h-12 border-2 border-primary/30 rounded-full animate-spin border-t-primary" />
               <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
               </div>
             </div>
             <p className="font-mono text-xs text-primary/50 animate-pulse">ESTABLISHING UPLINK...</p>
           </div>
        ) : sortedTargets?.length === 0 ? (
          <div className="text-center py-20 px-6 border border-dashed border-white/10 rounded-2xl mx-2">
            <Crosshair className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-display text-muted-foreground">No Active Targets</h3>
            <p className="text-sm text-muted-foreground/50 mt-2">Add objects to the tracking database to begin detection.</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {sortedTargets?.map((target) => (
              <motion.div
                key={target.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`
                  relative group overflow-hidden rounded-xl border transition-all duration-300
                  ${target.isFound 
                    ? "bg-secondary/5 border-secondary/30 shadow-[0_0_15px_rgba(255,0,255,0.1)]" 
                    : "bg-card/40 border-primary/10 hover:border-primary/40"}
                `}
              >
                {/* Status Bar */}
                <div className={`absolute top-0 left-0 w-1 h-full ${target.isFound ? 'bg-secondary' : 'bg-primary/30'}`} />

                <div className="p-4 pl-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-display font-bold text-lg text-foreground uppercase tracking-wide">
                          {target.name}
                        </h3>
                        {target.isFound && (
                          <span className="text-[10px] bg-secondary text-secondary-foreground px-1.5 py-0.5 font-bold rounded animate-pulse">
                            SIGNAL ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground font-mono">
                        {target.description || "No description provided"}
                      </p>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(target.id)}
                      disabled={deleteMutation.isPending}
                      className="text-destructive/50 hover:text-destructive hover:bg-destructive/10 -mt-2 -mr-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Telemetry Data */}
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-mono border-t border-white/5 pt-3">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Radio className={`w-3 h-3 ${target.isFound ? "text-secondary animate-pulse" : ""}`} />
                      <span>
                        {target.lastSeenAt 
                          ? `SEEN ${formatDistanceToNow(new Date(target.lastSeenAt))} AGO` 
                          : "NO SIGNAL"}
                      </span>
                    </div>
                    {target.lastLocation && (
                      <div className="flex items-center gap-2 text-primary/80">
                        <MapPin className="w-3 h-3" />
                        <span>
                           {Math.round(target.lastLocation.bearing)}° / {Math.round(target.lastLocation.distance)}m
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-24 right-6 z-20">
        <TargetDialog />
      </div>

      <Navigation />
    </div>
  );
}
