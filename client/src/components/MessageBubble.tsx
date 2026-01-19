import { cn } from "@/lib/utils";
import { User, Bot, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import type { Message, ServiceResult } from "@shared/schema";
import { ServiceCard } from "./ServiceCard";

interface MessageBubbleProps {
  message: Pick<Message, "role" | "content" | "metadata">;
  isLatest?: boolean;
}

export function MessageBubble({ message, isLatest }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const services = (message.metadata as any)?.services as ServiceResult[] | undefined;
  const hasServices = services && services.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex w-full gap-4 max-w-4xl mx-auto mb-8",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div className={cn(
        "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-sm",
        isUser ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground"
      )}>
        {isUser ? <User className="w-5 h-5" /> : <Bot className="w-6 h-6" />}
      </div>

      {/* Content Container */}
      <div className={cn("flex flex-col gap-2 min-w-0 max-w-[85%]", isUser && "items-end")}>
        
        {/* Name Label */}
        <span className="text-xs font-medium text-muted-foreground ml-1">
          {isUser ? "Você" : "Assistente Virtual Bahia"}
        </span>

        {/* Text Bubble */}
        <div className={cn(
          "px-5 py-3.5 rounded-2xl shadow-sm text-base leading-relaxed break-words",
          isUser 
            ? "bg-secondary text-secondary-foreground rounded-tr-none" 
            : "bg-white border border-border rounded-tl-none"
        )}>
          {message.content}
        </div>

        {/* Service Cards Grid (Only for assistant) */}
        {hasServices && (
          <div className="w-full mt-4">
             <div className="flex items-center gap-2 mb-3 text-sm font-medium text-primary">
                <Sparkles className="w-4 h-4" />
                <span>Serviços Encontrados</span>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
               {services.map((service, idx) => (
                 <ServiceCard 
                   key={service.id || idx} 
                   service={service} 
                   index={idx} 
                 />
               ))}
             </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
