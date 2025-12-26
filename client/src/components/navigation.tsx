import { Link, useLocation } from "wouter";
import { Crosshair, List, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();

  const links = [
    { href: "/", icon: Crosshair, label: "Detect" },
    { href: "/targets", icon: List, label: "Targets" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-t border-primary/20 pb-safe">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto">
        {links.map(({ href, icon: Icon, label }) => {
          const isActive = location === href;
          return (
            <Link key={href} href={href} className={cn(
              "flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300",
              isActive 
                ? "text-primary text-glow scale-110" 
                : "text-muted-foreground hover:text-primary/70"
            )}>
              <div className={cn(
                "p-1 rounded transition-all",
                isActive && "bg-primary/10 shadow-[0_0_10px_rgba(0,255,255,0.2)]"
              )}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] uppercase tracking-widest font-bold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
