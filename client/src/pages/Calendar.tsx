import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTasks, useUpdateTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { 
  format, 
  startOfWeek, 
  addDays, 
  isSameDay, 
  isToday,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  addMonths,
  subMonths
} from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon, CalendarDaysIcon, MapPinIcon, ClockIcon, RepeatIcon } from "lucide-react";
import type { Task } from "@shared/schema";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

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

export function Calendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const { data: allTasks = [] } = useTasks();
  const updateTaskMutation = useUpdateTask();
  const { toast } = useToast();

  const tasksWithDueDates = allTasks.filter((t) => t.dueDate);

  const tasksForSelectedDate = tasksWithDueDates.filter(
    (task) => task.dueDate && isSameDay(new Date(task.dueDate), selectedDate)
  );

  const handleTaskComplete = async (taskId: string, completed: boolean) => {
    try {
      await updateTaskMutation.mutateAsync({ id: taskId, data: { completed } });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update task",
        variant: "destructive",
      });
    }
  };

  const getTasksForDate = (date: Date) => {
    return tasksWithDueDates.filter(
      (task) => task.dueDate && isSameDay(new Date(task.dueDate), date)
    );
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  const activeTasks = tasksForSelectedDate.filter(t => !t.completed);
  const completedTasks = tasksForSelectedDate.filter(t => t.completed);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Calendar</h1>
        <p className="text-muted-foreground mb-3">
          <TypewriterText text="Your tasks organized by time" />
        </p>
        <div className="h-px bg-border/60 dark:bg-white/15" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Modern Grid Calendar */}
        <div className="lg:col-span-2">
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className="p-6">
              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <CalendarDaysIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-xl font-semibold">
                    {format(currentMonth, "MMMM yyyy")}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="h-8 w-8"
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="h-8 w-8"
                  >
                    <ChevronRightIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-2 mb-2">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="text-center text-xs font-semibold text-muted-foreground py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((day, index) => {
                  const dayTasks = getTasksForDate(day);
                  const isSelected = isSameDay(day, selectedDate);
                  const isTodayDate = isToday(day);
                  const isCurrentMonth = isSameMonth(day, currentMonth);

                  return (
                    <motion.button
                      key={day.toString()}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.01 }}
                      onClick={() => setSelectedDate(day)}
                      className={cn(
                        "relative aspect-square rounded-lg p-2 text-sm transition-all hover:scale-105",
                        isSelected && "bg-blue-600 text-white shadow-lg shadow-blue-600/30",
                        !isSelected && isTodayDate && "bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-semibold border-2 border-blue-600 dark:border-blue-400",
                        !isSelected && !isTodayDate && isCurrentMonth && "hover:bg-gray-100 dark:hover:bg-gray-800",
                        !isCurrentMonth && "text-muted-foreground/40"
                      )}
                    >
                      <div className="flex flex-col items-center justify-center h-full">
                        <span className={cn(
                          "text-base font-medium",
                          isSelected && "text-white"
                        )}>
                          {format(day, "d")}
                        </span>
                        {dayTasks.length > 0 && (
                          <div className="flex gap-0.5 mt-1">
                            {dayTasks.slice(0, 3).map((_, i) => (
                              <div
                                key={i}
                                className={cn(
                                  "h-1 w-1 rounded-full",
                                  isSelected ? "bg-white" : "bg-blue-600 dark:bg-blue-400"
                                )}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>

        {/* Task List for Selected Day */}
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">
              {isToday(selectedDate) ? "Today" : format(selectedDate, "EEEE, MMM d")}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {tasksForSelectedDate.length} {tasksForSelectedDate.length === 1 ? "task" : "tasks"}
            </p>
          </div>

          {tasksForSelectedDate.length === 0 ? (
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardContent className="py-12 text-center">
                <CalendarDaysIcon className="h-10 w-10 mx-auto mb-2 text-muted-foreground opacity-20" />
                <p className="text-sm text-muted-foreground">No tasks for this day</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {activeTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
                    <CardContent className="p-3">
                      <div className="flex items-start gap-2">
                        <Checkbox
                          checked={task.completed}
                          onCheckedChange={(checked) =>
                            handleTaskComplete(task.id, checked as boolean)
                          }
                          className="mt-0.5"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium leading-snug">
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                              {task.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-2 mt-1.5">
                            <Badge variant="secondary" className="text-xs py-0 px-1.5">
                              {task.priority}
                            </Badge>
                            {task.dueTime && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <ClockIcon className="h-3 w-3" />
                                {task.dueTime}
                              </div>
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
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <RepeatIcon className="h-3 w-3" />
                                {task.repeat.charAt(0).toUpperCase() + task.repeat.slice(1)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              {completedTasks.length > 0 && (
                <div className="pt-2 space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Done
                  </p>
                  {completedTasks.map((task) => (
                    <Card
                      key={task.id}
                      className="border border-gray-200 dark:border-gray-800 bg-muted/30"
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start gap-2">
                          <Checkbox
                            checked={task.completed}
                            onCheckedChange={(checked) =>
                              handleTaskComplete(task.id, checked as boolean)
                            }
                            className="mt-0.5"
                          />
                          <p className="text-sm font-medium leading-snug line-through text-muted-foreground flex-1">
                            {task.title}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
