import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useCreateScribble, useUpdateScribble } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { MicIcon, MicOffIcon } from "lucide-react";
import type { Scribble } from "@shared/schema";

interface ScribbleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scribble?: Scribble;
}

export function ScribbleDialog({ open, onOpenChange, scribble }: ScribbleDialogProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isListeningTitle, setIsListeningTitle] = useState(false);
  const [isListeningContent, setIsListeningContent] = useState(false);
  const { toast } = useToast();
  const recognitionTitleRef = useRef<any>(null);
  const recognitionContentRef = useRef<any>(null);
  
  const createMutation = useCreateScribble();
  const updateMutation = useUpdateScribble();

  useEffect(() => {
    if (open) {
      setTitle(scribble?.title || "");
      setContent(scribble?.content || "");
    }
  }, [open, scribble]);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      
      recognitionTitleRef.current = new SpeechRecognition();
      recognitionTitleRef.current.continuous = false;
      recognitionTitleRef.current.interimResults = false;
      recognitionTitleRef.current.lang = 'en-US';
      recognitionTitleRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setTitle(transcript);
        setIsListeningTitle(false);
      };
      recognitionTitleRef.current.onerror = () => {
        setIsListeningTitle(false);
        toast({
          title: "Voice input error",
          description: "Could not process voice input. Please try again.",
          variant: "destructive",
        });
      };
      recognitionTitleRef.current.onend = () => {
        setIsListeningTitle(false);
      };

      recognitionContentRef.current = new SpeechRecognition();
      recognitionContentRef.current.continuous = false;
      recognitionContentRef.current.interimResults = false;
      recognitionContentRef.current.lang = 'en-US';
      recognitionContentRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setContent(transcript);
        setIsListeningContent(false);
      };
      recognitionContentRef.current.onerror = () => {
        setIsListeningContent(false);
        toast({
          title: "Voice input error",
          description: "Could not process voice input. Please try again.",
          variant: "destructive",
        });
      };
      recognitionContentRef.current.onend = () => {
        setIsListeningContent(false);
      };
    }

    return () => {
      if (recognitionTitleRef.current) {
        recognitionTitleRef.current.stop();
      }
      if (recognitionContentRef.current) {
        recognitionContentRef.current.stop();
      }
    };
  }, [toast]);

  const toggleVoiceInputTitle = () => {
    if (!recognitionTitleRef.current) {
      toast({
        title: "Voice input not supported",
        description: "Your browser doesn't support voice input.",
        variant: "destructive",
      });
      return;
    }

    if (isListeningTitle) {
      recognitionTitleRef.current.stop();
      setIsListeningTitle(false);
    } else {
      if (recognitionContentRef.current && isListeningContent) {
        recognitionContentRef.current.stop();
        setIsListeningContent(false);
      }
      recognitionTitleRef.current.start();
      setIsListeningTitle(true);
      toast({
        title: "Listening...",
        description: "Speak the title now",
      });
    }
  };

  const toggleVoiceInputContent = () => {
    if (!recognitionContentRef.current) {
      toast({
        title: "Voice input not supported",
        description: "Your browser doesn't support voice input.",
        variant: "destructive",
      });
      return;
    }

    if (isListeningContent) {
      recognitionContentRef.current.stop();
      setIsListeningContent(false);
    } else {
      if (recognitionTitleRef.current && isListeningTitle) {
        recognitionTitleRef.current.stop();
        setIsListeningTitle(false);
      }
      recognitionContentRef.current.start();
      setIsListeningContent(true);
      toast({
        title: "Listening...",
        description: "Speak the content now",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (scribble) {
        await updateMutation.mutateAsync({
          id: scribble.id,
          data: { title, content },
        });
        toast({
          title: "Success",
          description: "Scribble updated successfully",
        });
      } else {
        await createMutation.mutateAsync({ title, content });
        toast({
          title: "Success",
          description: "Scribble created successfully",
        });
      }
      onOpenChange(false);
      setTitle("");
      setContent("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save scribble",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{scribble ? "Edit Scribble" : "New Scribble"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <div className="relative">
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter title..."
                  required
                  className="pr-10"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={toggleVoiceInputTitle}
                  className={`absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 ${
                    isListeningTitle ? "text-primary animate-pulse" : ""
                  }`}
                >
                  {isListeningTitle ? <MicOffIcon className="h-4 w-4" /> : <MicIcon className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="content">Content</Label>
              <div className="relative">
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your thoughts..."
                  rows={6}
                  required
                  className="pr-10"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={toggleVoiceInputContent}
                  className={`absolute right-1 top-2 h-8 w-8 ${
                    isListeningContent ? "text-primary animate-pulse" : ""
                  }`}
                >
                  {isListeningContent ? <MicOffIcon className="h-4 w-4" /> : <MicIcon className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {scribble ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
