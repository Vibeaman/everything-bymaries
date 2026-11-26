import { ImageIcon } from "lucide-react";
export function ProductPicture({ src, alt, className = "", priority = false }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return src ? <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" className={className} />
    : <div className={`flex items-center justify-center bg-secondary text-muted-foreground ${className}`} role="img" aria-label={`No picture for ${alt}`}><ImageIcon className="size-12" aria-hidden="true" /></div>;
}