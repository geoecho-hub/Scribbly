import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTaskSchema } from "@shared/schema";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useCreateTask, useScribbles, useCreateScribble } from "@/lib/api";
import { CalendarIcon, PlusIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const quickTaskSchema = insertTaskSchema.extend({
  title: z.string().min(1, "Task title is required"),
  scribbleId: z.string().min(1, "Please select a scribble"),
});

export function QuickAddTask() {
  const [open, setOpen] = useState(false);
  const [showNewScribble, setShowNewScribble] = useState(false);
  const [newScribbleTitle, setNewScribbleTitle] = useState("");
  const { toast } = useToast();
  const createTaskMutation = useCreateTask();
  const createScribbleMutation = useCreateScribble();
  const { data: scribbles = [] } = useScribbles();

  const form = useForm<z.infer<typeof quickTaskSchema>>({
    resolver: zodResolver(quickTaskSchema),
    defaultValues: {
      title: "",
      scribbleId: "",
      completed: false,
      favorite: false,
      dueDate: null,
    },
  });

  const handleSubmit = async (data: z.infer<typeof quickTaskSchema>) => {
    try {
      let scribbleId = data.scribbleId;

      if (scribbleId === "new") {
        if (!newScribbleTitle.trim()) {
          toast({
            title: "Error",
            description: "Please enter a title for the new scribble",
            variant: "destructive",
          });
          return;
        }

        const newScribble = await createScribbleMutation.mutateAsync({
          title: newScribbleTitle,
          content: "",
        });
        scribbleId = newScribble.id;
      }

      await createTaskMutation.mutateAsync({
        scribbleId,
        data: {
          title: data.title,
          completed: data.completed,
          favorite: data.favorite,
          dueDate: data.dueDate,
        },
      });

      toast({
        title: "Success",
        description: "Task created successfully",
      });

      form.reset();
      setNewScribbleTitle("");
      setShowNewScribble(false);
      setOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create task",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-6 md:bottom-8 md:right-8 h-14 w-14 rounded-full bg-[#4285f4] hover:bg-[#4285f4]/90 shadow-lg"
        size="icon"
        data-testid="button-quick-add-task"
      >
        <PlusIcon className="h-6 w-6" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-testid="dialog-quick-add-task">
          <DialogHeader>
            <DialogTitle>Quick Add Task</DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Task Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter task title..."
                        {...field}
                        data-testid="input-task-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="scribbleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Add to Scribble</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        const isNew = value === "new";
                        setShowNewScribble(isNew);
                        if (!isNew) {
                          setNewScribbleTitle("");
                        }
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-scribble">
                          <SelectValue placeholder="Select a scribble" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {scribbles.map((scribble) => (
                          <SelectItem key={scribble.id} value={scribble.id}>
                            {scribble.title}
                          </SelectItem>
                        ))}
                        <SelectItem value="new">+ Create New Scribble</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {showNewScribble && (
                <div>
                  <FormLabel>New Scribble Title</FormLabel>
                  <Input
                    placeholder="Enter scribble title..."
                    value={newScribbleTitle}
                    onChange={(e) => setNewScribbleTitle(e.target.value)}
                    data-testid="input-new-scribble-title"
                  />
                </div>
              )}

              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date (Optional)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                            data-testid="button-select-due-date"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(new Date(field.value), "PPP") : "Pick a date"}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value ? new Date(field.value) : undefined}
                          onSelect={(date) => field.onChange(date?.toISOString() || null)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    form.reset();
                    setNewScribbleTitle("");
                    setShowNewScribble(false);
                  }}
                  className="flex-1"
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-[#4285f4] hover:bg-[#4285f4]/90"
                  disabled={
                    createTaskMutation.isPending ||
                    createScribbleMutation.isPending ||
                    (showNewScribble && !newScribbleTitle.trim())
                  }
                  data-testid="button-create-task"
                >
                  {createTaskMutation.isPending || createScribbleMutation.isPending
                    ? "Creating..."
                    : "Create Task"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
