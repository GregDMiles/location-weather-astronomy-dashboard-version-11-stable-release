import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border/40 bg-card/30 backdrop-blur-sm mt-16">
      <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
        <p className="flex items-center justify-center gap-2 flex-wrap">
          © 2025 AstroWeather. Built with{" "}
          <Heart className="w-4 h-4 text-destructive fill-destructive" /> using{" "}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
          >
            caffeine.ai
          </a>
        </p>
        <p className="text-xs mt-2 text-muted-foreground/70">
          Version 11 - Stable Release Snapshot
        </p>
      </div>
    </footer>
  );
}
