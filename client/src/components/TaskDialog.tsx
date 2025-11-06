import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { useCreateTask, useUpdateTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { CalendarIcon, StarIcon } from "lucide-react";
import { format } from "date-fns";
import type { Task } from "@shared/schema";
import { cn } from "@/lib/utils";

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scribbleId?: string;
  task?: Task;
}

export function TaskDialog({ open, onOpenChange, scribbleId, task }: TaskDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [favorite, setFavorite] = useState(false);
  const { toast } = useToast();
  
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();

  useEffect(() => {
    if (open) {
      setTitle(task?.title || "");
      setDescription(task?.description || "");
      setDueDate(task?.dueDate ? new Date(task.dueDate) : undefined);
      setFavorite(task?.favorite || false);
    }
  }, [open, task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (task) {
        await updateMutation.mutateAsync({
          id: task.id,
          data: { 
            title, 
            description: description || null, 
            dueDate: dueDate ? dueDate.toISOString() : null, 
            favorite 
          } as any,
        });
        toast({
          title: "Success",
          description: "Task updated successfully",
        });
      } else {
        await createMutation.mutateAsync({ 
          title, 
          description: description || null, 
          dueDate: dueDate ? dueDate.toISOString() : null, 
          favorite,
          completed: false,
        } as any);
        toast({
          title: "Success",
          description: "Task created successfully",
        });
      }
      onOpenChange(false);
      setTitle("");
      setDescription("");
      setDueDate(undefined);
      setFavorite(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save task",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Task" : "New Task"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="task-title">Task</Label>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter task..."
                required
                data-testid="input-task-title"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="task-description">Description</Label>
              <Textarea
                id="task-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details..."
                rows={3}
                data-testid="input-task-description"
              />
            </div>
            <div className="grid gap-2">
              <Label>Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "justify-start text-left font-normal",
                      !dueDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <StarIcon className="h-4 w-4" />
                <Label htmlFor="favorite">Favorite</Label>
              </div>
              <Switch
                id="favorite"
                checked={favorite}
                onCheckedChange={setFavorite}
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
              {task ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
