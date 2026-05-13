import { useState, useRef, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Sidebar } from "@/components/Sidebar";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { 
  useGetOpenaiConversation, 
  useCreateOpenaiConversation,
  getGetOpenaiConversationQueryKey,
  getListOpenaiConversationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

type Role = "user" | "assistant";
interface LocalMessage {
  id: string | number;
  role: Role;
  content: string;
}

export default function Chat() {
  const [, params] = useRoute("/c/:id");
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const conversationId = params?.id ? parseInt(params.id, 10) : undefined;
  
  const { data: conversation, isLoading } = useGetOpenaiConversation(
    conversationId as number, 
    { query: { enabled: !!conversationId, queryKey: getGetOpenaiConversationQueryKey(conversationId as number) } }
  );

  const createConversation = useCreateOpenaiConversation();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [localMessages, setLocalMessages] = useState<LocalMessage[]>([]);

  // Reset or update local messages when conversation changes
  useEffect(() => {
    if (conversation?.messages) {
      setLocalMessages(conversation.messages.map(m => ({ id: m.id, role: m.role as Role, content: m.content })));
    } else if (!conversationId) {
      setLocalMessages([]);
    }
  }, [conversation?.messages, conversationId]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [localMessages, streamingMessage]);

  const streamResponse = async (cId: number, content: string) => {
    setIsStreaming(true);
    setStreamingMessage("");
    
    try {
      const response = await fetch(`/api/openai/conversations/${cId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      
      if (!response.body) throw new Error("No response body");
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const text = decoder.decode(value);
        const lines = text.split("\n").filter(l => l.startsWith("data: "));
        
        for (const line of lines) {
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;
          
          try {
            const json = JSON.parse(jsonStr);
            if (json.done) break;
            if (json.content) {
              fullContent += json.content;
              setStreamingMessage(fullContent);
            }
          } catch (e) {
            console.error("Failed to parse SSE JSON", e);
          }
        }
      }

      // Done streaming
      setLocalMessages(prev => [...prev, { id: Date.now(), role: "assistant", content: fullContent }]);
      setStreamingMessage("");
      queryClient.invalidateQueries({ queryKey: getGetOpenaiConversationQueryKey(cId) });
      
    } catch (err) {
      console.error("Streaming error:", err);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleSend = async (content: string) => {
    // Optimistic UI for user message
    const userMsg: LocalMessage = { id: `temp-${Date.now()}`, role: "user", content };
    setLocalMessages(prev => [...prev, userMsg]);

    let targetConvId = conversationId;

    if (!targetConvId) {
      // Create new conversation first
      try {
        const title = content.length > 40 ? content.slice(0, 40) + "..." : content;
        const newConv = await createConversation.mutateAsync({ data: { title } });
        targetConvId = newConv.id;
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        // Update URL without a full reload
        setLocation(`/c/${targetConvId}`);
      } catch (err) {
        console.error("Failed to create conversation", err);
        return;
      }
    }

    if (targetConvId) {
      await streamResponse(targetConvId, content);
    }
  };

  const showEmptyState = !conversationId && localMessages.length === 0;

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col relative min-w-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto pb-32">
          {showEmptyState ? (
            <div className="h-full flex flex-col items-center justify-center p-8">
              <div className="w-16 h-16 rounded-xl bg-primary flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,255,170,0.15)]">
                <div className="w-4 h-4 bg-primary-foreground rounded-full shadow-[0_0_12px_rgba(0,255,170,0.8)]" />
              </div>
              <h1 className="text-3xl font-mono font-bold tracking-tight mb-3">LUMINA TERMINAL</h1>
              <p className="text-muted-foreground max-w-md text-center text-[15px] mb-8">
                A precision-engineered thinking companion. Focused, fast, and ready.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                {[
                  "Explain quantum computing as if I am 5.",
                  "Write a React hook for debouncing.",
                  "Analyze the philosophical themes in Blade Runner.",
                  "Create a weekly workout routine for strength."
                ].map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(prompt)}
                    className="p-4 text-left border border-border rounded-lg bg-card hover:border-primary/50 transition-colors"
                  >
                    <div className="text-sm">{prompt}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="pb-8">
              {localMessages.map(msg => (
                <ChatMessage key={msg.id} role={msg.role} content={msg.content} />
              ))}
              {isStreaming && streamingMessage && (
                <ChatMessage role="assistant" content={streamingMessage} />
              )}
              {isStreaming && !streamingMessage && (
                <ChatMessage role="assistant" content="▋" />
              )}
            </div>
          )}
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background to-transparent pt-12">
          <ChatInput onSend={handleSend} disabled={isStreaming || (!!conversationId && isLoading)} />
        </div>
      </div>
    </div>
  );
}
