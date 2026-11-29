import { Crown } from "lucide-react";

export function Brand({ compact = false }: { compact?: boolean }) {
  return <div className="brand">
    <span className="brand-mark"><Crown size={21} strokeWidth={1.65} aria-hidden="true" /></span>
    {!compact && <div><span className="brand-title">ROYAL<span> INTELLIGENCE</span></span>
      <span className="brand-subtitle">RISKIT ROYALE GROWTH OS</span></div>}
  </div>;
}
