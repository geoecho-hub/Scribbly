import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlusIcon, ChevronDownIcon, PenLineIcon, CheckSquareIcon, AlertCircleIcon, Edit2Icon, TrashIcon, MoreVerticalIcon, MapPinIcon, ClockIcon, RepeatIcon, SendIcon, MicIcon, MicOffIcon } from "lucide-react";
import { ScribbleCard } from "@/components/ScribbleCard";
import { cn } from "@/lib/utils";
import { ScribbleDialog } from "@/components/ScribbleDialog";
import { TaskDialog } from "@/components/TaskDialog";
import { useScribbles, useTasks, useUpdateTask, useDeleteTask } from "@/lib/api";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { Task } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { motion, AnimatePresence } from "framer-motion";

function TypewriterText({ text }: { text: string }) {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setDisplayedText("");
    setCurrentIndex(0);
  }, [text]);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 15);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, text]);

  return <>{displayedText}</>;
}

export const Home = (): JSX.Element => {
  const [username, setUsername] = useState(localStorage.getItem("username") || "User");
  const [showNewScribbleDialog, setShowNewScribbleDialog] = useState(false);
  const [showNewTaskDialog, setShowNewTaskDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [deleteTaskId, setDeleteTaskId] = useState<string | undefined>();
  const [scribblesOpen, setScribblesOpen] = useState(false);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);
  const [fabExpanded, setFabExpanded] = useState(false);
  const [quickInput, setQuickInput] = useState("");
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [subtitleKey, setSubtitleKey] = useState(0);
  const fabRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const handleUsernameChange = () => {
      setUsername(localStorage.getItem("username") || "User");
    };
    
    window.addEventListener("storage", handleUsernameChange);
    return () => window.removeEventListener("storage", handleUsernameChange);
  }, []);
  
  useEffect(() => {
    setSubtitleKey(prev => prev + 1);
  }, []);
  
  const { data: scribbles = [], isLoading: scribblesLoading } = useScribbles();
  const { data: tasks = [], isLoading: tasksLoading } = useTasks();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const { toast } = useToast();

  const activeTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);

  useEffect(() => {
    if (!scribblesLoading && scribbles.length > 0) {
      setScribblesOpen(true);
    }
  }, [scribbles.length, scribblesLoading]);

  useEffect(() => {
    if (!tasksLoading && activeTasks.length > 0) {
      setTasksOpen(true);
    }
  }, [activeTasks.length, tasksLoading]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (fabRef.current && !fabRef.current.contains(event.target as Node)) {
        setFabExpanded(false);
      }
    };

    if (fabExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [fabExpanded]);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';
      
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setQuickInput(transcript);
        setIsListening(false);
      };
      
      recognitionRef.current.onerror = () => {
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
        description: "Speak now to create a task",
      });
    }
  };

  const handleQuickSubmit = async () => {
    if (!quickInput.trim() || isCreatingTask) return;

    setIsCreatingTask(true);
    try {
      const response = await fetch("/api/ai/create-task", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: quickInput }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.taskCreated === true) {
          await queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
          await queryClient.refetchQueries({ queryKey: ["/api/tasks"] });
          toast({
            title: "Task created",
            description: data.message,
          });
          setQuickInput("");
        } else {
          toast({
            title: "Not a task",
            description: data.message || "I couldn't create a task from that message.",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to create task. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Quick task creation error:", error);
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingTask(false);
    }
  };

  const handleTaskToggle = async (task: Task, checked: boolean) => {
    try {
      await updateTask.mutateAsync({
        id: task.id,
        data: { completed: checked },
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update task",
        variant: "destructive",
      });
    }
  };

  const handleTaskDelete = async () => {
    if (!deleteTaskId) return;
    try {
      await deleteTask.mutateAsync(deleteTaskId);
      toast({
        title: "Success",
        description: "Task deleted successfully",
      });
      setDeleteTaskId(undefined);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete task",
        variant: "destructive",
      });
    }
  };

  const TaskCard = ({ task, index }: { task: Task; index?: number }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, x: -100 }}
      transition={{ duration: 0.3, delay: (index || 0) * 0.05, layout: { duration: 0.2 } }}
    >
      <Card className="p-4 bg-card/40 backdrop-blur-xl border-white/10 hover:bg-card/50 transition-all">
        <div className="flex items-start gap-3">
          <Checkbox 
            checked={task.completed} 
            onCheckedChange={(checked) => handleTaskToggle(task, checked as boolean)}
            className="mt-1"
            data-testid={`checkbox-task-${task.id}`}
          />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
              {task.title}
            </h3>
            {task.priority === "important" && (
              <Badge variant="outline" className="flex items-center gap-1 border-orange-500 text-orange-500">
                <AlertCircleIcon className="h-3 w-3" />
                Important
              </Badge>
            )}
          </div>
          {task.description && (
            <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 mt-2">
            {task.dueDate && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <ClockIcon className="h-3 w-3" />
                {new Date(task.dueDate).toLocaleDateString()}
                {task.dueTime && ` at ${task.dueTime}`}
              </p>
            )}
            {task.location && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.location)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
                data-testid={`link-location-${task.id}`}
              >
                <MapPinIcon className="h-3 w-3" />
                {task.location}
              </a>
            )}
            {task.repeat && task.repeat !== "none" && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <RepeatIcon className="h-3 w-3" />
                {task.repeat.charAt(0).toUpperCase() + task.repeat.slice(1)}
              </p>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-task-menu-${task.id}`}>
              <MoreVerticalIcon className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditingTask(task)} data-testid={`button-edit-task-${task.id}`}>
              <Edit2Icon className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setDeleteTaskId(task.id)} className="text-destructive" data-testid={`button-delete-task-${task.id}`}>
              <TrashIcon className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
    </motion.div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Welcome, {username}</h1>
        <p className="text-muted-foreground mb-3">
          <TypewriterText key={subtitleKey} text="All your tasks and scribbles await" />
        </p>
        <div className="h-px bg-border/60 dark:bg-white/15" />
      </div>

      <div className="space-y-3">
      <Collapsible open={scribblesOpen} onOpenChange={setScribblesOpen}>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <PenLineIcon className="h-5 w-5 text-foreground" strokeWidth={1.5} />
            <h2 className="text-xl font-semibold">Scribbles</h2>
            <span className="text-sm text-muted-foreground">({scribbles.length})</span>
          </div>
          <CollapsibleTrigger asChild>
            <button 
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
              data-testid="button-toggle-scribbles"
            >
              <ChevronDownIcon className={cn("h-5 w-5 transition-transform duration-300", scribblesOpen && "rotate-180")} />
            </button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="space-y-4 mt-4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2">
          {scribblesLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading scribbles...</div>
          ) : scribbles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No scribbles yet. Click the + button to create one!
            </div>
          ) : (
            <div className="grid gap-4">
              {scribbles.slice(0, 5).map((scribble, index) => (
                <motion.div
                  key={scribble.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <ScribbleCard scribble={scribble} />
                </motion.div>
              ))}
              {scribbles.length > 5 && (
                <p className="text-center text-sm text-muted-foreground">
                  And {scribbles.length - 5} more...
                </p>
              )}
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>

      <div className="h-px bg-border/60 dark:bg-white/15" />

      <Collapsible open={tasksOpen} onOpenChange={setTasksOpen}>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <CheckSquareIcon className="h-5 w-5 text-foreground" strokeWidth={1.5} />
            <h2 className="text-xl font-semibold">Tasks</h2>
            <span className="text-sm text-muted-foreground">({activeTasks.length})</span>
          </div>
          <CollapsibleTrigger asChild>
            <button 
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
              data-testid="button-toggle-tasks"
            >
              <ChevronDownIcon className={cn("h-5 w-5 transition-transform duration-300", tasksOpen && "rotate-180")} />
            </button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="space-y-4 mt-4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2">
          {tasksLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading tasks...</div>
          ) : activeTasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No active tasks. Click the + button to create one!
            </div>
          ) : (
            <div className="grid gap-3">
              <AnimatePresence mode="popLayout">
                {activeTasks.slice(0, 5).map((task, index) => (
                  <TaskCard key={task.id} task={task} index={index} />
                ))}
              </AnimatePresence>
              {activeTasks.length > 5 && (
                <p className="text-center text-sm text-muted-foreground">
                  And {activeTasks.length - 5} more...
                </p>
              )}
            </div>
          )}

          {completedTasks.length > 0 && (
            <Collapsible open={doneOpen} onOpenChange={setDoneOpen} className="mt-4">
              <CollapsibleTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="w-full justify-between p-3 h-auto"
                  data-testid="button-toggle-done"
                >
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-medium">Done</h3>
                    <span className="text-sm text-muted-foreground">({completedTasks.length})</span>
                  </div>
                  <ChevronDownIcon className={cn("h-4 w-4 transition-transform duration-300", doneOpen && "rotate-180")} />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-3 mt-3">
                <div className="grid gap-3">
                  <AnimatePresence mode="popLayout">
                    {completedTasks.map((task, index) => (
                      <TaskCard key={task.id} task={task} index={index} />
                    ))}
                  </AnimatePresence>
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}
        </CollapsibleContent>
      </Collapsible>
      </div>

      <div className="fixed bottom-20 md:bottom-8 left-0 right-0 z-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <Input
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleQuickSubmit();
                }
              }}
              placeholder="Set a quick task..."
              className="w-full pr-20 h-12 bg-background/95 backdrop-blur-xl border-white/10 shadow-lg rounded-md"
              disabled={isCreatingTask}
              data-testid="input-quick-task"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={toggleVoiceInput}
                className={`h-8 w-8 ${isListening ? 'bg-primary text-white animate-pulse' : ''}`}
                disabled={isCreatingTask}
                data-testid="button-voice-quick"
              >
                {isListening ? <MicOffIcon className="h-4 w-4" /> : <MicIcon className="h-4 w-4" />}
              </Button>
              <Button
                type="button"
                size="icon"
                variant={isCreatingTask || !quickInput.trim() ? "ghost" : "default"}
                onClick={handleQuickSubmit}
                className="h-8 w-8"
                disabled={isCreatingTask || !quickInput.trim()}
                data-testid="button-send-quick"
              >
                <SendIcon className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div ref={fabRef} className="fixed bottom-36 right-6 md:bottom-24 md:right-8 flex items-center gap-3 z-30">
        <AnimatePresence>
          {fabExpanded && (
            <>
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.2 }}
              >
                <Button
                  onClick={() => {
                    setShowNewScribbleDialog(true);
                    setFabExpanded(false);
                  }}
                  className="h-12 px-4 rounded-2xl bg-[#4285f4] hover:bg-[#4285f4]/90 shadow-lg"
                  data-testid="button-new-scribble"
                >
                  <PenLineIcon className="mr-2 h-4 w-4" />
                  Scribble
                </Button>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.2, delay: 0.05 }}
              >
                <Button
                  onClick={() => {
                    setShowNewTaskDialog(true);
                    setFabExpanded(false);
                  }}
                  className="h-12 px-4 rounded-2xl bg-[#4285f4] hover:bg-[#4285f4]/90 shadow-lg"
                  data-testid="button-new-task"
                >
                  <CheckSquareIcon className="mr-2 h-4 w-4" />
                  Task
                </Button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
        <Button
          onClick={() => setFabExpanded(!fabExpanded)}
          className="h-14 w-14 rounded-2xl bg-[#4285f4] hover:bg-[#4285f4]/90 shadow-lg transition-transform"
          size="icon"
          data-testid="button-fab-toggle"
          style={{ transform: fabExpanded ? 'rotate(45deg)' : 'rotate(0deg)' }}
        >
          <PlusIcon className="h-6 w-6" />
        </Button>
      </div>

      <ScribbleDialog open={showNewScribbleDialog} onOpenChange={setShowNewScribbleDialog} />
      <TaskDialog open={showNewTaskDialog} onOpenChange={setShowNewTaskDialog} />
      <TaskDialog 
        open={!!editingTask} 
        onOpenChange={(open) => !open && setEditingTask(undefined)} 
        task={editingTask}
      />

      <AlertDialog open={!!deleteTaskId} onOpenChange={(open) => !open && setDeleteTaskId(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this task? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleTaskDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
