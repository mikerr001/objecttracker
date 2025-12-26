import { useState } from "react";
import { useCreateTargetItem } from "@/hooks/use-items";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Common COCO-SSD classes for autocomplete/select
const COCO_CLASSES = [
  "person", "bicycle", "car", "motorcycle", "airplane", "bus", "train", "truck", "boat", 
  "traffic light", "fire hydrant", "stop sign", "parking meter", "bench", "bird", "cat", 
  "dog", "horse", "sheep", "cow", "elephant", "bear", "zebra", "giraffe", "backpack", 
  "umbrella", "handbag", "tie", "suitcase", "frisbee", "skis", "snowboard", "sports ball", 
  "kite", "baseball bat", "baseball glove", "skateboard", "surfboard", "tennis racket", 
  "bottle", "wine glass", "cup", "fork", "knife", "spoon", "bowl", "banana", "apple", 
  "sandwich", "orange", "broccoli", "carrot", "hot dog", "pizza", "donut", "cake", "chair", 
  "couch", "potted plant", "bed", "dining table", "toilet", "tv", "laptop", "mouse", 
  "remote", "keyboard", "cell phone", "microwave", "oven", "toaster", "sink", "refrigerator", 
  "book", "clock", "vase", "scissors", "teddy bear", "hair drier", "toothbrush"
].sort();

export function TargetDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { mutate, isPending } = useCreateTargetItem();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    mutate(
      { name: name.toLowerCase(), description }, 
      {
        onSuccess: () => {
          setOpen(false);
          setName("");
          setDescription("");
          toast({
            title: "Target Acquired",
            description: `Now tracking ${name}`,
            className: "bg-background border-primary text-foreground"
          });
        },
        onError: (err) => {
          toast({
            title: "Error",
            description: err.message,
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full w-14 h-14 bg-primary text-primary-foreground shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:shadow-[0_0_30px_rgba(0,255,255,0.6)] hover:bg-primary/90 transition-all duration-300">
          <Plus className="w-6 h-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-background/95 border-primary/20 backdrop-blur-xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-primary tracking-widest uppercase">Add New Target</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Object Class</Label>
            <Select value={name} onValueChange={setName}>
              <SelectTrigger className="bg-black/50 border-primary/20 text-foreground h-12">
                <SelectValue placeholder="Select object type..." />
              </SelectTrigger>
              <SelectContent className="bg-background border-primary/20 max-h-60">
                {COCO_CLASSES.map(cls => (
                  <SelectItem key={cls} value={cls} className="focus:bg-primary/20 focus:text-primary">
                    {cls}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[10px] text-muted-foreground">Select a standard class recognizable by the neural network.</p>
          </div>
          
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Mission Notes (Optional)</Label>
            <Input 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Red backpack, lost keys..."
              className="bg-black/50 border-primary/20 h-12 focus:border-primary focus:ring-1 focus:ring-primary/50"
            />
          </div>

          <Button 
            type="submit" 
            disabled={!name || isPending}
            className="w-full h-12 bg-primary text-primary-foreground font-bold tracking-widest uppercase hover:bg-primary/80 disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Initiate Tracking"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
