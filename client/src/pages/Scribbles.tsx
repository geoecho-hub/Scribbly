import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MicIcon, SendIcon } from "lucide-react";
import { ScribbleCard } from "@/components/ScribbleCard";
import { useScribbles, useCreateScribble } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export const Scribbles = (): JSX.Element => {
  const [content, setContent] = useState("");
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: scribbles = [], isLoading } = useScribbles();
  const createScribble = useCreateScribble();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      await createScribble.mutateAsync({
        title: content.substring(0, 50) + (content.length > 50 ? "..." : ""),
        content: content,
      });
      setContent("");
      inputRef.current?.focus();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create scribble",
        variant: "destructive",
      });
    }
  };

  const handleVoiceInput = async () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({
        title: "Not Supported",
        description: "Voice input is not supported in your browser",
        variant: "destructive",
      });
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      toast({
        title: "Error",
        description: "Voice recognition failed. Please try again.",
        variant: "destructive",
      });
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setContent(transcript);
    };

    recognition.start();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#111111] dark:text-foreground mb-2">Scribbles</h1>
        <p className="text-[#4b4b4b] dark:text-muted-foreground">Capture your quick thoughts</p>
      </div>

      <motion.form 
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm pb-4"
      >
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind..."
            className="flex-1 h-12 text-base border-2 focus-visible:ring-[#4285f4]"
            data-testid="input-quick-scribble"
          />
          <Button
            type="button"
            onClick={handleVoiceInput}
            variant="outline"
            size="icon"
            className={`h-12 w-12 ${isListening ? 'bg-red-500 text-white' : ''}`}
            data-testid="button-voice-input"
          >
            <MicIcon className="h-5 w-5" />
          </Button>
          <Button
            type="submit"
            size="icon"
            className="h-12 w-12 bg-[#4285f4] hover:bg-[#4285f4]/90"
            disabled={!content.trim() || createScribble.isPending}
            data-testid="button-send-scribble"
          >
            <SendIcon className="h-5 w-5" />
          </Button>
        </div>
      </motion.form>

      {isLoading ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 text-muted-foreground"
        >
          Loading scribbles...
        </motion.div>
      ) : scribbles.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12 text-muted-foreground"
        >
          No scribbles yet. Type your first thought above!
        </motion.div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {scribbles.map((scribble, index) => (
              <motion.div
                key={scribble.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <ScribbleCard scribble={scribble} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
