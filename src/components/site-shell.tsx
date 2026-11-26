import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo.webp";
import { FACEBOOK_URL, TIKTOK_URL } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-3 ${className}`}>
      <Button asChild variant="ghost" className="min-h-11 text-foreground focus-visible:ring-2 focus-visible:ring-gold">
      <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Follow Everything by Maries on TikTok (opens in a new tab)" title="TikTok — opens in a new tab">
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true" focusable="false">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.9 2.9 0 0 1-2.88 2.5 2.9 2.9 0 0 1-2.89-2.89 2.9 2.9 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.16 8.16 0 0 0 4.77 1.52V6.76a4.85 4.85 0 0 1-1-.07Z" />
        </svg>
        <span>TikTok</span>
      </a>
      </Button>
      <Button asChild variant="ghost" className="min-h-11 text-foreground focus-visible:ring-2 focus-visible:ring-gold">
      <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Follow Everything by Maries on Facebook (opens in a new tab)" title="Facebook — opens in a new tab">
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true" focusable="false">
          <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
        </svg>
        <span>Facebook</span>
      </a>
      </Button>
    </div>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-ink/95 text-ink-foreground backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" aria-label="Everything by Maries home"><img src={logo} alt="Everything by Maries" className="h-10 w-auto" /></Link>
        <nav className="flex items-center gap-4 text-[11px] uppercase tracking-[0.2em]">
          <Button asChild variant="ghost" size="icon" className="text-ink-foreground hover:text-gold"><Link to="/shop" search={{ category: undefined }} aria-label="Search catalogue" title="Search catalogue"><Search aria-hidden="true" /></Link></Button>
          <Link to="/shop" search={{ category: undefined }} className="hover:text-gold">Shop</Link>
          <Link to="/about" className="hover:text-gold">About</Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink px-6 pb-24 pt-12 text-center text-ink-foreground/60 md:pb-12">
      <div className="hairline mx-auto mb-8 w-40" />
      <img src={logo} alt="" loading="lazy" className="mx-auto h-14 w-auto" />
      <SocialLinks className="mt-6 [&_a]:text-ink-foreground" />
      <p className="mt-4 text-xs tracking-wide">Curated for you, delivered with care. © {new Date().getFullYear()} Everything by Maries</p>
    </footer>
  );
}
