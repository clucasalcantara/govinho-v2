import { MessageSquareText } from "lucide-react";

export function Header() {
  return (
    <header className="bg-white border-b border-border sticky top-0 z-10 shadow-sm backdrop-blur-sm bg-white/90">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-md shadow-primary/20">
            {/* Bahia Flag inspired colors */}
            <div className="relative w-6 h-4 bg-white overflow-hidden rounded-sm">
               <div className="absolute top-0 left-0 w-2.5 h-2.5 bg-primary"></div>
               <div className="absolute top-1 left-3 w-4 h-1 bg-red-600"></div>
            </div>
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg text-primary leading-none">
              SAC Digital
            </h1>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">
              Governo do Estado da Bahia
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-secondary/50 rounded-full border border-secondary">
          <MessageSquareText className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-secondary-foreground">
            Assistente Virtual de Serviços
          </span>
        </div>
      </div>
    </header>
  );
}
