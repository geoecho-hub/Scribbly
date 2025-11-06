import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { useTasks, useUpdateTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { format, isSameDay, startOfMonth, endOfMonth, isToday } from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { Task } from "@shared/schema";
import { motion } from "framer-motion";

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

  const getDatesWithTasks = () => {
    const dates = new Set<string>();
    tasksWithDueDates.forEach((task) => {
      if (task.dueDate) {
        const date = new Date(task.dueDate);
        if (date >= startOfMonth(currentMonth) && date <= endOfMonth(currentMonth)) {
          dates.add(format(date, "yyyy-MM-dd"));
        }
      }
    });
    return dates;
  };

  const datesWithTasks = getDatesWithTasks();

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

  const modifiers = {
    hasTasks: (date: Date) => {
      const dateStr = format(date, "yyyy-MM-dd");
      return datesWithTasks.has(dateStr);
    },
  };

  const modifiersClassNames = {
    hasTasks: "has-tasks-dot",
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-3xl font-semibold mb-2">Calendar</h1>
        <p className="text-muted-foreground">View and manage your tasks by date</p>
      </motion.div>

      <div className="grid lg:grid-cols-[1fr,400px] gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="overflow-hidden">
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-primary" />
                  {format(currentMonth, "MMMM yyyy")}
                </h2>
              </div>
              
              <style>{`
                .has-tasks-dot::after {
                  content: '';
                  position: absolute;
                  bottom: 4px;
                  left: 50%;
                  transform: translateX(-50%);
                  width: 4px;
                  height: 4px;
                  border-radius: 50%;
                  background: hsl(var(--primary));
                }
                .rdp {
                  width: 100%;
                }
                .rdp-months {
                  width: 100%;
                }
                .rdp-month {
                  width: 100%;
                }
                .rdp-table {
                  width: 100%;
                  max-width: 100%;
                }
                .rdp-head_cell,
                .rdp-cell {
                  width: 14.28%;
                  padding: 0.75rem 0;
                }
                .rdp-day {
                  border-radius: 0.75rem;
                }
              `}</style>
              
              <CalendarComponent
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                month={currentMonth}
                onMonthChange={setCurrentMonth}
                modifiers={modifiers}
                modifiersClassNames={modifiersClassNames}
                className="w-full"
                data-testid="calendar-component"
              />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="space-y-4"
        >
          <Card>
            <CardContent className="p-6">
              <div className="mb-4">
                <h3 className="font-semibold text-lg">
                  {isToday(selectedDate) ? "Today" : format(selectedDate, "MMMM d, yyyy")}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {tasksForSelectedDate.length} {tasksForSelectedDate.length === 1 ? "task" : "tasks"}
                </p>
              </div>

              {tasksForSelectedDate.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-sm">No tasks scheduled</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tasksForSelectedDate.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                      data-testid={`task-${task.id}`}
                    >
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={(checked) =>
                          handleTaskComplete(task.id, checked as boolean)
                        }
                        data-testid={`checkbox-task-${task.id}`}
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-medium ${
                            task.completed ? "line-through text-muted-foreground" : ""
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
