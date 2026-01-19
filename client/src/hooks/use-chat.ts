import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";
import { useRef, useEffect } from "react";

// Types derived from the schema
type Conversation = z.infer<typeof api.conversations.get.responses[200]>;
type ChatResponse = z.infer<typeof api.chat.sendMessage.responses[200]>;

export function useCreateConversation() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.conversations.create.path, {
        method: api.conversations.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create conversation");
      return api.conversations.create.responses[201].parse(await res.json());
    },
  });
}

export function useConversation(id: number | null) {
  return useQuery({
    queryKey: [api.conversations.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.conversations.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch conversation");
      return api.conversations.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
    refetchInterval: false, // Don't poll, rely on mutations
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ conversationId, message }: { conversationId: number; message: string }) => {
      const res = await fetch(api.chat.sendMessage.path, {
        method: api.chat.sendMessage.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, message }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.chat.sendMessage.responses[200].parse(await res.json());
    },
    onMutate: async ({ conversationId, message }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: [api.conversations.get.path, conversationId] });

      // Snapshot the previous value
      const previousConversation = queryClient.getQueryData<Conversation>([api.conversations.get.path, conversationId]);

      // Optimistically update to the new value
      if (previousConversation) {
        queryClient.setQueryData<Conversation>([api.conversations.get.path, conversationId], {
          ...previousConversation,
          messages: [
            ...previousConversation.messages,
            { role: "user", content: message, metadata: {} },
          ],
        });
      }

      return { previousConversation };
    },
    onSuccess: (data, { conversationId }) => {
      // Add the assistant's response to the cache
      const currentConversation = queryClient.getQueryData<Conversation>([api.conversations.get.path, conversationId]);
      
      if (currentConversation) {
        queryClient.setQueryData<Conversation>([api.conversations.get.path, conversationId], {
          ...currentConversation,
          messages: [
            ...currentConversation.messages,
            { role: data.role, content: data.content, metadata: data.metadata },
          ],
        });
      } else {
         // Fallback if cache was empty for some reason
         queryClient.invalidateQueries({ queryKey: [api.conversations.get.path, conversationId] });
      }
    },
    onError: (_err, { conversationId }, context) => {
      // Rollback
      if (context?.previousConversation) {
        queryClient.setQueryData(
          [api.conversations.get.path, conversationId],
          context.previousConversation
        );
      }
    },
    onSettled: (_data, _error, { conversationId }) => {
      queryClient.invalidateQueries({ queryKey: [api.conversations.get.path, conversationId] });
    },
  });
}

// Helper hook to scroll to bottom
export function useScrollToBottom<T extends HTMLElement>(trigger: any) {
  const ref = useRef<T>(null);
  
  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  }, [trigger]);

  return ref;
}
