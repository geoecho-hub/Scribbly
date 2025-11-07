import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateTask, useUpdateTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { CalendarIcon, MicIcon, MicOffIcon, ClockIcon, MapPinIcon } from "lucide-react";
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
  const [dueTime, setDueTime] = useState("");
  const [location, setLocation] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<any[]>([]);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [repeat, setRepeat] = useState<string>("none");
  const [priority, setPriority] = useState<"normal" | "important">("normal");
  const [isListeningTitle, setIsListeningTitle] = useState(false);
  const [isListeningDescription, setIsListeningDescription] = useState(false);
  const { toast } = useToast();
  const recognitionTitleRef = useRef<any>(null);
  const recognitionDescriptionRef = useRef<any>(null);
  const locationDebounceRef = useRef<any>(null);
  
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();

  useEffect(() => {
    if (open) {
      setTitle(task?.title || "");
      setDescription(task?.description || "");
      setDueDate(task?.dueDate ? new Date(task.dueDate) : undefined);
      setDueTime(task?.dueTime || "");
      setLocation(task?.location || "");
      setRepeat(task?.repeat || "none");
      setPriority((task?.priority as "normal" | "important") || "normal");
    }

    return () => {
      if (locationDebounceRef.current) {
        clearTimeout(locationDebounceRef.current);
      }
    };
  }, [open, task]);

  const fetchLocationSuggestions = async (query: string) => {
    if (!query || query.length < 3) {
      setLocationSuggestions([]);
      setShowLocationSuggestions(false);
      return;
    }

    const apiKey = import.meta.env.VITE_GEOAPIFY_API_KEY;
    if (!apiKey) return;

    try {
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(query)}&apiKey=${apiKey}&limit=5`
      );
      const data = await response.json();
      setLocationSuggestions(data.features || []);
      setShowLocationSuggestions(true);
    } catch (error) {
      console.error('Failed to fetch location suggestions:', error);
    }
  };

  const handleLocationChange = (value: string) => {
    setLocation(value);
    
    if (locationDebounceRef.current) {
      clearTimeout(locationDebounceRef.current);
    }

    locationDebounceRef.current = setTimeout(() => {
      fetchLocationSuggestions(value);
    }, 300);
  };

  const selectLocationSuggestion = (suggestion: any) => {
    const formatted = suggestion.properties.formatted || 
                     suggestion.properties.address_line1 || 
                     suggestion.properties.name || '';
    setLocation(formatted);
    setShowLocationSuggestions(false);
    setLocationSuggestions([]);
  };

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

      recognitionDescriptionRef.current = new SpeechRecognition();
      recognitionDescriptionRef.current.continuous = false;
      recognitionDescriptionRef.current.interimResults = false;
      recognitionDescriptionRef.current.lang = 'en-US';
      recognitionDescriptionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setDescription(transcript);
        setIsListeningDescription(false);
      };
      recognitionDescriptionRef.current.onerror = () => {
        setIsListeningDescription(false);
        toast({
          title: "Voice input error",
          description: "Could not process voice input. Please try again.",
          variant: "destructive",
        });
      };
      recognitionDescriptionRef.current.onend = () => {
        setIsListeningDescription(false);
      };
    }

    return () => {
      if (recognitionTitleRef.current) {
        recognitionTitleRef.current.stop();
      }
      if (recognitionDescriptionRef.current) {
        recognitionDescriptionRef.current.stop();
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
      if (recognitionDescriptionRef.current && isListeningDescription) {
        recognitionDescriptionRef.current.stop();
        setIsListeningDescription(false);
      }
      recognitionTitleRef.current.start();
      setIsListeningTitle(true);
      toast({
        title: "Listening...",
        description: "Speak the task title now",
      });
    }
  };

  const toggleVoiceInputDescription = () => {
    if (!recognitionDescriptionRef.current) {
      toast({
        title: "Voice input not supported",
        description: "Your browser doesn't support voice input.",
        variant: "destructive",
      });
      return;
    }

    if (isListeningDescription) {
      recognitionDescriptionRef.current.stop();
      setIsListeningDescription(false);
    } else {
      if (recognitionTitleRef.current && isListeningTitle) {
        recognitionTitleRef.current.stop();
        setIsListeningTitle(false);
      }
      recognitionDescriptionRef.current.start();
      setIsListeningDescription(true);
      toast({
        title: "Listening...",
        description: "Speak the description now",
      });
    }
  };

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
            dueTime: dueTime || null,
            location: location || null,
            repeat: repeat !== "none" ? repeat : null,
            priority 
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
          dueTime: dueTime || null,
          location: location || null,
          repeat: repeat !== "none" ? repeat : null,
          priority,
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
      setDueTime("");
      setLocation("");
      setRepeat("none");
      setPriority("normal");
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
              <div className="relative">
                <Input
                  id="task-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter task..."
                  required
                  data-testid="input-task-title"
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
              <Label htmlFor="task-description">Description</Label>
              <div className="relative">
                <Textarea
                  id="task-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add details..."
                  rows={3}
                  data-testid="input-task-description"
                  className="pr-10"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={toggleVoiceInputDescription}
                  className={`absolute right-1 top-2 h-8 w-8 ${
                    isListeningDescription ? "text-primary animate-pulse" : ""
                  }`}
                >
                  {isListeningDescription ? <MicOffIcon className="h-4 w-4" /> : <MicIcon className="h-4 w-4" />}
                </Button>
              </div>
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
            <div className="grid gap-2">
              <Label htmlFor="due-time">Time</Label>
              <div className="relative">
                <Input
                  id="due-time"
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className={cn(
                    "w-full h-10 pl-10 justify-start text-left font-normal",
                    !dueTime && "text-muted-foreground"
                  )}
                  data-testid="input-task-time"
                />
                <ClockIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Location</Label>
              <div className="relative">
                <div className="relative">
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => handleLocationChange(e.target.value)}
                    onFocus={() => location.length >= 3 && setShowLocationSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowLocationSuggestions(false), 200)}
                    placeholder="Search for a place..."
                    className="pl-10"
                    data-testid="input-task-location"
                  />
                  <MapPinIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                </div>
                {showLocationSuggestions && locationSuggestions.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-md shadow-md max-h-60 overflow-y-auto">
                    {locationSuggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        onClick={() => selectLocationSuggestion(suggestion)}
                        className="px-3 py-2 hover:bg-accent cursor-pointer text-sm"
                      >
                        <div className="font-medium">
                          {suggestion.properties.name || suggestion.properties.address_line1}
                        </div>
                        {suggestion.properties.address_line2 && (
                          <div className="text-xs text-muted-foreground">
                            {suggestion.properties.address_line2}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">Start typing to search for places (min 3 characters)</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="repeat">Repeat</Label>
              <Select value={repeat} onValueChange={setRepeat}>
                <SelectTrigger id="repeat" data-testid="select-repeat">
                  <SelectValue placeholder="Select repeat" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={priority} onValueChange={(value) => setPriority(value as "normal" | "important")}>
                <SelectTrigger id="priority" data-testid="select-priority">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="important">Important</SelectItem>
                </SelectContent>
              </Select>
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
              {task ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
