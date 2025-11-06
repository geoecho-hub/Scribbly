import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SendIcon, BotIcon, UserIcon, Loader2Icon, MicIcon, MicOffIcon, ListTodoIcon, SaveIcon, HistoryIcon, TrashIcon, Edit2Icon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { ChatSession, ChatSessionWithMessages } from "@shared/schema";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  taskCreated?: boolean;
}

function TypewriterText({ text }: { text: string }) {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 20);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, text]);

  return <>{displayedText}</>;
}

export function AIChat() {
  const [activeTab, setActiveTab] = useState("chat");
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hi! I'm Scribbly AI, your intelligent task assistant. I can help you create tasks, manage your workflow, or just chat. Try saying 'Add a task to buy groceries tomorrow' or ask me anything!",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [typingMessageId, setTypingMessageId] = useState<string | null>(null);
  const [deleteSessionId, setDeleteSessionId] = useState<string | undefined>();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();
  
  const { data: chatSessions = [] } = useQuery<ChatSession[]>({
    queryKey: ["/api/chat-sessions"],
  });
  
  const deleteChatMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await apiRequest("DELETE", `/api/chat-sessions/${sessionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat-sessions"] });
      toast({
        title: "Success",
        description: "Chat session deleted",
      });
      setDeleteSessionId(undefined);
    },
  });
  
  const saveChatMutation = useMutation({
    mutationFn: async () => {
      if (messages.length <= 1) {
        throw new Error("Nothing to save yet");
      }
      
      const firstUserMessage = messages.find(m => m.role === "user");
      const title = firstUserMessage 
        ? firstUserMessage.content.substring(0, 50) + (firstUserMessage.content.length > 50 ? "..." : "")
        : "New Chat";
      
      const messagesToSave = messages.map(msg => ({
        role: msg.role,
        content: msg.content,
        taskCreated: msg.taskCreated || false,
      }));
      
      const response = await apiRequest("POST", "/api/chat-sessions", { 
        title,
        messages: messagesToSave,
      });
      const session = await response.json();
      
      setCurrentSessionId(session.id);
      return session;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat-sessions"] });
      toast({
        title: "Success",
        description: "Chat saved successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save chat",
        variant: "destructive",
      });
    },
  });
  
  const loadChatSession = async (sessionId: string) => {
    try {
      setTypingMessageId(null);
      setIsListening(false);
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      const response = await apiRequest("GET", `/api/chat-sessions/${sessionId}`);
      const session: ChatSessionWithMessages = await response.json();
      const loadedMessages: Message[] = session.messages.map((msg) => ({
        id: msg.id,
        role: msg.role as "user" | "assistant",
        content: msg.content,
        timestamp: new Date(msg.createdAt),
        taskCreated: msg.taskCreated,
      }));
      setMessages(loadedMessages);
      setCurrentSessionId(sessionId);
      setActiveTab("chat");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load chat session",
        variant: "destructive",
      });
    }
  };
  
  const startNewChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: "Hi! I'm Scribbly AI, your intelligent task assistant. I can help you create tasks, manage your workflow, or just chat. Try saying 'Add a task to buy groceries tomorrow' or ask me anything!",
        timestamp: new Date(),
      },
    ]);
    setCurrentSessionId(null);
    setActiveTab("chat");
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, typingMessageId]);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast({
          title: "Voice input error",
          description: "Could not process voice input. Please try again.",
          variant: "destructive",
        });
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [toast]);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast({
        title: "Voice input not supported",
        description: "Your browser doesn't support voice input.",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      toast({
        title: "Listening...",
        description: "Speak now to input your message",
      });
    }
  };

  const tryCreateTask = async (userInput: string) => {
    try {
      const response = await fetch("/api/ai/create-task", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userInput }),
      });

      if (response.ok) {
        const data = await response.json();
        queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
        return data.message;
      }
    } catch (error) {
      return null;
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setIsLoading(true);

    try {
      const taskMessage = await tryCreateTask(currentInput);

      if (taskMessage) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: taskMessage + " ✅",
          timestamp: new Date(),
          taskCreated: true,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        toast({
          title: "Task created",
          description: "I've added that task for you!",
        });
      } else {
        const response = await fetch("/api/ai/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: [...messages, userMessage].map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to get AI response");
        }

        const data = await response.json();

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message,
          timestamp: new Date(),
        };

        setTypingMessageId(assistantMessage.id);
        setMessages((prev) => [...prev, assistantMessage]);
        
        setTimeout(() => {
          setTypingMessageId(null);
        }, data.message.length * 20);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to get AI response",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-4xl mx-auto relative">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2 flex items-center gap-2">
              <BotIcon className="h-8 w-8 text-primary" />
              Scribbly AI
            </h1>
            <p className="text-muted-foreground">Your intelligent task assistant with voice mode</p>
          </div>
          {activeTab === "chat" && messages.length > 1 && !currentSessionId && (
            <div className="flex gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={startNewChat}
                    data-testid="button-new-chat"
                  >
                    <BotIcon className="h-4 w-4 mr-2" />
                    New Chat
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Start a new conversation</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => saveChatMutation.mutate()}
                    disabled={saveChatMutation.isPending}
                    data-testid="button-save-chat"
                  >
                    <SaveIcon className="h-4 w-4 mr-2" />
                    {saveChatMutation.isPending ? "Saving..." : "Save Chat"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Save this conversation</TooltipContent>
              </Tooltip>
            </div>
          )}
          {activeTab === "chat" && currentSessionId && (
            <Button
              variant="outline"
              size="sm"
              onClick={startNewChat}
              data-testid="button-new-chat"
            >
              <BotIcon className="h-4 w-4 mr-2" />
              New Chat
            </Button>
          )}
        </div>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="w-fit mb-4">
          <TabsTrigger value="chat" data-testid="tab-chat">Chat</TabsTrigger>
          <TabsTrigger value="saved" data-testid="tab-saved">Saved Chats</TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="flex-1 flex flex-col mt-0">{/* Chat content continues below */}

      <Card className="flex-1 flex flex-col overflow-hidden bg-card/40 backdrop-blur-xl border-white/10 mb-20">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4 pb-4">
            <AnimatePresence mode="popLayout">
              {messages.map((message, index) => {
                const isTyping = typingMessageId === message.id;
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, scale: 0.8, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: -20 }}
                    transition={{ 
                      duration: 0.4,
                      type: "spring",
                      stiffness: 200,
                      damping: 20
                    }}
                    className={`flex gap-3 ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                        className="flex-shrink-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center"
                      >
                        <BotIcon className="h-5 w-5 text-white" />
                      </motion.div>
                    )}
                    <motion.div
                      initial={{ scale: 0.9 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className={`max-w-[80%] rounded-xl p-3 ${
                        message.role === "user"
                          ? "bg-primary text-white"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {message.taskCreated && (
                        <div className="flex items-center gap-1 text-xs mb-1 opacity-75">
                          <ListTodoIcon className="h-3 w-3" />
                          <span>Task Created</span>
                        </div>
                      )}
                      <motion.p 
                        className="text-sm whitespace-pre-wrap"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                      >
                        {isTyping ? (
                          <TypewriterText text={message.content} />
                        ) : (
                          message.content
                        )}
                      </motion.p>
                      <p
                        className={`text-xs mt-1 opacity-60`}
                      >
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </motion.div>
                    {message.role === "user" && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                        className="flex-shrink-0 h-8 w-8 rounded-full bg-muted flex items-center justify-center"
                      >
                        <UserIcon className="h-5 w-5 text-foreground" />
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ 
                  duration: 0.4,
                  type: "spring",
                  stiffness: 200,
                  damping: 20
                }}
                className="flex gap-3"
              >
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                  className="flex-shrink-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center"
                >
                  <BotIcon className="h-5 w-5 text-white" />
                </motion.div>
                <motion.div 
                  initial={{ scale: 0.9 }}
                  animate={{ scale: [0.9, 1.05, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                  className="bg-muted text-foreground rounded-xl p-3"
                >
                  <Loader2Icon className="h-5 w-5 animate-spin" />
                </motion.div>
              </motion.div>
            )}
          </div>
        </ScrollArea>
      </Card>

          <div className="fixed bottom-20 md:bottom-8 left-0 right-0 z-20 px-4">
            <div className="max-w-4xl mx-auto">
              <form onSubmit={handleSubmit}>
                <div className="relative">
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask me anything or create a task..."
                    className="w-full pr-24 h-12 bg-background/95 backdrop-blur-xl border-white/10 shadow-lg rounded-full"
                    disabled={isLoading}
                    data-testid="input-ai-chat"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={toggleVoiceInput}
                          disabled={isLoading}
                          className={`h-8 w-8 rounded-full ${isListening ? "bg-primary text-white animate-pulse" : ""}`}
                          data-testid="button-voice-input"
                        >
                          {isListening ? (
                            <MicOffIcon className="h-4 w-4" />
                          ) : (
                            <MicIcon className="h-4 w-4" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {isListening ? "Stop listening" : "Voice input"}
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="submit"
                          size="icon"
                          disabled={!input.trim() || isLoading}
                          className="h-8 w-8 rounded-full bg-primary hover:bg-primary/90"
                          data-testid="button-send-message"
                        >
                          {isLoading ? (
                            <Loader2Icon className="h-4 w-4 animate-spin" />
                          ) : (
                            <SendIcon className="h-4 w-4" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        Send message
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="saved" className="flex-1 mt-0">
          <Card className="h-full bg-card/40 backdrop-blur-xl border-white/10">
            <ScrollArea className="h-full p-6">
              {chatSessions.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <HistoryIcon className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <p className="text-sm">No saved chats yet</p>
                  <p className="text-xs mt-2">Save your conversations to revisit them later</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {chatSessions.map((session, index) => {
                      const { data: sessionDetails } = useQuery<ChatSessionWithMessages>({
                        queryKey: ["/api/chat-sessions", session.id],
                        enabled: false,
                      });
                      
                      return (
                        <motion.div
                          key={session.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.2, delay: index * 0.05 }}
                        >
                          <Card
                            className={`p-4 bg-card/40 backdrop-blur-xl border-white/10 hover:bg-card/50 transition-all cursor-pointer ${
                              currentSessionId === session.id ? 'border-primary' : ''
                            }`}
                            onClick={() => loadChatSession(session.id)}
                            data-testid={`chat-session-${session.id}`}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-sm line-clamp-1">{session.title}</h3>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {new Date(session.updatedAt).toLocaleDateString()} at{" "}
                                  {new Date(session.updatedAt).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteSessionId(session.id);
                                }}
                                data-testid={`button-delete-session-${session.id}`}
                              >
                                <TrashIcon className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </ScrollArea>
          </Card>
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!deleteSessionId} onOpenChange={() => setDeleteSessionId(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Chat Session</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this chat? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteSessionId && deleteChatMutation.mutate(deleteSessionId)}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
