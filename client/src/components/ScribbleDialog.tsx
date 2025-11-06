import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useCreateScribble, useUpdateScribble } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { Scribble } from "@shared/schema";

interface ScribbleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scribble?: Scribble;
}

export function ScribbleDialog({ open, onOpenChange, scribble }: ScribbleDialogProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const { toast } = useToast();
  
  const createMutation = useCreateScribble();
  const updateMutation = useUpdateScribble();

  useEffect(() => {
    if (open) {
      setTitle(scribble?.title || "");
      setContent(scribble?.content || "");
    }
  }, [open, scribble]);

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
          <DialogDescription>
            {scribble ? "Update your scribble details below." : "Create a new scribble to capture your thoughts."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter title..."
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your thoughts..."
                rows={6}
                required
              />
            </div>
          </div>
          <DialogFooter>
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
