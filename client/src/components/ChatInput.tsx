import { SendHorizontal, Loader2 } from "lucide-react";
import { useState, FormEvent } from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
}

export function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSend(input);
      setInput("");
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border p-4 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.05)]">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Como posso ajudar? Ex: Segunda via do RG, Agendar Detran..."
            disabled={isLoading}
            className="w-full pl-5 pr-14 py-4 bg-secondary/30 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-xl outline-none transition-all placeholder:text-muted-foreground text-foreground disabled:opacity-50 font-medium"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 p-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <SendHorizontal className="w-5 h-5" />
            )}
          </button>
        </form>
        <div className="text-center mt-2">
           <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
             Serviço de Atendimento ao Cidadão - Inteligência Artificial
           </p>
        </div>
      </div>
    </div>
  );
}
