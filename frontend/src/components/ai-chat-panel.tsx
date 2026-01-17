import { useState, useRef, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Send,
  Bot,
  User,
  Sparkles,
  Scale,
  Heart,
  Phone,
  X,
  Loader2,
  RotateCcw
} from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { getAnonymousId, getConversationId, resetConversation } from "@/lib/anonymous";
import { type AiMessage } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

import { useLanguage } from "@/lib/language";

interface AiChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const quickActions = [
  { label: "Find Legal Help", icon: Scale, action: "I need help finding legal assistance for my situation." },
  { label: "Mental Health Resources", icon: Heart, action: "Can you help me find mental health support resources?" },
  { label: "Crisis Support", icon: Phone, action: "I'm in crisis and need immediate help." },
];

export function AiChatPanel({ isOpen, onClose }: AiChatPanelProps) {
  const [message, setMessage] = useState("");
  const [conversationKey, setConversationKey] = useState(0); // Force re-render on new conversation
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { data: me } = useQuery({ queryKey: ["/api/auth/me"], enabled: isOpen });
  const { t } = useLanguage();

  // Use useMemo to ensure stable IDs
  const anonymousId = useMemo(() => getAnonymousId(), []);
  const conversationId = useMemo(() => getConversationId(), [conversationKey]);

  const { data: messages = [], isLoading, error } = useQuery<AiMessage[]>({
    queryKey: ["/api/ai/messages", conversationId, conversationKey],
    enabled: isOpen,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
    refetchOnWindowFocus: false,
  });

  // Log for debugging
  useEffect(() => {
    if (isOpen) {
      console.log("AI Chat Panel opened:", { conversationId, anonymousId });
    }
  }, [isOpen, conversationId, anonymousId]);

  useEffect(() => {
    if (error) {
      console.error("AI messages query error:", error);
    }
    if (messages.length > 0) {
      console.log("Loaded messages:", messages.length);
    }
  }, [error, messages]);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!me) {
        throw new Error("Unauthorized");
      }
      const response = await apiRequest("POST", "/api/ai/chat", {
        anonymousId,
        conversationId,
        content,
      });
      return await response.json();
    },
    onMutate: async (newContent: string) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["/api/ai/messages", conversationId] });

      // Snapshot the previous value
      const previousMessages = queryClient.getQueryData<AiMessage[]>(["/api/ai/messages", conversationId, conversationKey]);

      // Optimistically update to the new value - create empty array if none exists
      const currentMessages = previousMessages || [];
      queryClient.setQueryData(["/api/ai/messages", conversationId, conversationKey], [
        ...currentMessages,
        {
          id: Math.random().toString(), // temporary id
          anonymousId,
          conversationId,
          role: "user",
          content: newContent,
          createdAt: new Date().toISOString(),
        }
      ]);

      // Clear input immediately for better UX
      setMessage("");

      return { previousMessages };
    },
    onSuccess: (data) => {
      // Update with real data from server
      queryClient.setQueryData(["/api/ai/messages", conversationId, conversationKey], (old: AiMessage[] = []) => {
        // Filter out any temporary optimistic IDs
        return [...old.filter(m => typeof m.id === 'number' || !m.id.toString().startsWith('0.')), data];
      });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/messages", conversationId] });
    },
    onError: (err, newContent, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(["/api/ai/messages", conversationId, conversationKey], context.previousMessages);
      }
      toast({
        title: "Chat Error",
        description: "The AI companion is responding slowly or having trouble connecting.",
        variant: "destructive"
      });
    },
  });

  const handleSend = () => {
    if (!message.trim() || sendMessageMutation.isPending) return;
    if (!me) {
      window.location.href = "/login";
      return;
    }
    sendMessageMutation.mutate(message.trim());
  };

  const handleQuickAction = (action: string) => {
    sendMessageMutation.mutate(action);
  };

  const handleNewConversation = () => {
    resetConversation();
    // Force component to re-render and get new conversation ID
    setConversationKey(prev => prev + 1);
    // Invalidate all message queries
    queryClient.invalidateQueries({ queryKey: ["/api/ai/messages"] });
    setMessage("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sendMessageMutation.isPending]);

  useEffect(() => {
    if (isOpen && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <Card
      className="fixed inset-y-0 right-0 w-full sm:inset-auto sm:bottom-4 sm:right-4 sm:w-96 sm:h-[600px] flex flex-col z-[100] shadow-2xl rounded-none sm:rounded-2xl border-none sm:border transition-all duration-300 animate-in slide-in-from-right sm:slide-in-from-bottom-4"
      data-testid="panel-ai-chat"
    >
      <div className="flex items-center justify-between gap-4 p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">{t.ai.title}</h3>
            <p className="text-xs text-muted-foreground">Here to help and listen</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-chat"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {!me ? (
          <div className="h-full flex flex-col items-center justify-center gap-3">
            <p className="text-sm text-muted-foreground">Please login to use the AI companion.</p>
            <div className="flex gap-2">
              <Button onClick={() => (window.location.href = "/login")}>Login</Button>
              <Button variant="outline" onClick={() => (window.location.href = "/register")}>Register</Button>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full p-4">
            <div className="text-center">
              <p className="text-sm text-destructive mb-2">Failed to load messages</p>
              <p className="text-xs text-muted-foreground">{error instanceof Error ? error.message : "Unknown error"}</p>
            </div>
          </div>
        ) : isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length === 0 ? (
          <div className="space-y-4">
            <div className="text-center py-8">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Bot className="h-8 w-8 text-muted-foreground" />
              </div>
              <h4 className="font-medium mb-2">Welcome to Your Safe Space</h4>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                {t.ai.disclaimer}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground text-center mb-3">Quick Actions</p>
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className={`w-full justify-start gap-2 ${action.icon === Phone ? 'hidden sm:flex' : ''}`}
                  onClick={() => handleQuickAction(action.action)}
                  data-testid={`button-quick-action-${index}`}
                >
                  <action.icon className="h-4 w-4" />
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                data-testid={`message-${msg.id}`}
              >
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === "user" ? "bg-primary" : "bg-muted"
                    }`}
                >
                  {msg.role === "user" ? (
                    <User className="h-4 w-4 text-primary-foreground" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>
                <div
                  className={`flex-1 space-y-1 ${msg.role === "user" ? "text-right" : ""}`}
                >
                  <div
                    className={`inline-block p-3 rounded-lg max-w-[85%] ${msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                      }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                  </p>
                  {msg.suggestedCategory && msg.role === "assistant" && (
                    <Badge variant="secondary" className="mt-2">
                      Suggested: {msg.suggestedCategory}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
            {sendMessageMutation.isPending && (
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.ai.placeholder}
            className="min-h-10 max-h-32 resize-none"
            data-testid="input-chat-message"
          />
          <Button
            onClick={handleSend}
            disabled={!message.trim() || sendMessageMutation.isPending}
            size="icon"
            data-testid="button-send-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Your conversation is private and anonymous
        </p>
      </div>
    </Card >
  );
}
