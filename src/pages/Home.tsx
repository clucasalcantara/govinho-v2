"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { ChatInput } from "@/components/ChatInput";
import { MessageBubble } from "@/components/MessageBubble";
import { useConversation, useCreateConversation, useSendMessage, useScrollToBottom } from "@/hooks/use-chat";
import { Loader2, AlertCircle } from "lucide-react";

export default function Home() {
  const [conversationId, setConversationId] = useState<number | null>(null);
  
  const createConversation = useCreateConversation();
  const sendMessage = useSendMessage();
  const { data: conversation, isLoading: isLoadingHistory, error } = useConversation(conversationId);
  
  const scrollRef = useScrollToBottom<HTMLDivElement>(conversation?.messages);

  // Initialize conversation on mount
  useEffect(() => {
    if (!conversationId) {
      createConversation.mutate(undefined, {
        onSuccess: (data) => {
          setConversationId(data.id);
        }
      });
    }
  }, []);

  const handleSend = (message: string) => {
    if (conversationId) {
      sendMessage.mutate({ conversationId, message });
    }
  };

  if (createConversation.isPending && !conversationId) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium animate-pulse">Iniciando atendimento...</p>
      </div>
    );
  }

  if (error || createConversation.isError) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-4 text-center">
        <div className="w-16 h-16 bg-red-50 text-destructive rounded-full flex items-center justify-center">
           <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Não foi possível conectar</h2>
        <p className="text-muted-foreground max-w-md">
          Ocorreu um erro ao iniciar o chat. Por favor, tente recarregar a página.
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <Header />
      
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth pb-32"
      >
        <div className="max-w-4xl mx-auto min-h-full flex flex-col justify-end">
          {/* Welcome Message */}
          {(!conversation?.messages || conversation.messages.length === 0) && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 opacity-60">
               <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mb-6">
                 <img 
                   src="https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=200&h=200&fit=crop" 
                   /* decorative technology abstract */
                   alt="Logo"
                   className="w-12 h-12 opacity-50 grayscale"
                 />
               </div>
               <h3 className="text-2xl font-bold text-primary mb-2">Bem-vindo ao SAC Digital</h3>
               <p className="text-muted-foreground max-w-sm">
                 Estou aqui para ajudar você a encontrar serviços públicos do estado da Bahia.
                 O que você procura hoje?
               </p>
            </div>
          )}

          {/* Messages */}
          {conversation?.messages.map((msg, idx) => (
            <MessageBubble 
              key={idx} 
              message={msg} 
              isLatest={idx === conversation.messages.length - 1} 
            />
          ))}
          
          {/* Loading Indicator for Assistant Reply */}
          {sendMessage.isPending && (
             <div className="flex w-full gap-4 max-w-4xl mx-auto mb-8 flex-row">
               <div className="flex-shrink-0 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-sm">
                 <Loader2 className="w-5 h-5 animate-spin" />
               </div>
               <div className="flex flex-col gap-2">
                 <span className="text-xs font-medium text-muted-foreground ml-1">Assistente Virtual Bahia</span>
                 <div className="px-5 py-3.5 bg-white border border-border rounded-2xl rounded-tl-none shadow-sm w-fit">
                   <div className="flex gap-1.5">
                     <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                     <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                     <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce"></div>
                   </div>
                 </div>
               </div>
             </div>
          )}
        </div>
      </main>

      <ChatInput 
        onSend={handleSend} 
        isLoading={sendMessage.isPending || isLoadingHistory} 
      />
    </div>
  );
}
