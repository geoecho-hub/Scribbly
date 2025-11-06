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
    <div className="max-w-4xl mx-auto px-2 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-3xl font-semibold mb-2">Calendar</h1>
        <p className="text-muted-foreground">View and manage your tasks by date</p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="w-full"
      >
        <Card className="overflow-hidden bg-card/40 backdrop-blur-xl border-white/10">
          <CardContent className="p-8">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-semibold flex items-center justify-center gap-2">
                <CalendarIcon className="h-6 w-6 text-[#4285f4]" />
                {format(currentMonth, "MMMM yyyy")}
              </h2>
            </div>
            
            <style>{`
              .has-tasks-dot::after {
                content: '';
                position: absolute;
                bottom: 6px;
                left: 50%;
                transform: translateX(-50%);
                width: 5px;
                height: 5px;
                border-radius: 50%;
                background: #4285f4;
              }
              .rdp {
                width: 100%;
                --rdp-cell-size: 60px;
                --rdp-accent-color: #4285f4;
              }
              .rdp-months {
                width: 100%;
                justify-content: center;
              }
              .rdp-month {
                width: 100%;
                max-width: 500px;
                margin: 0 auto;
              }
              .rdp-table {
                width: 100%;
                max-width: 100%;
              }
              .rdp-head_cell {
                font-weight: 600;
                color: hsl(var(--muted-foreground));
                font-size: 0.875rem;
                padding: 0.5rem;
              }
              .rdp-cell {
                padding: 0.25rem;
              }
              .rdp-day {
                width: 48px;
                height: 48px;
                border-radius: 12px;
                font-size: 0.9375rem;
                transition: all 0.2s ease;
              }
              .rdp-day:hover:not(.rdp-day_selected) {
                background-color: hsl(var(--muted));
              }
              .rdp-day_selected {
                background-color: #4285f4 !important;
                color: white !important;
                font-weight: 600;
              }
              .rdp-day_today:not(.rdp-day_selected) {
                font-weight: 600;
                color: #4285f4;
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
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="w-full"
      >
        <Card className="bg-card/40 backdrop-blur-xl border-white/10">
          <CardContent className="p-6">
            <div className="mb-6 text-center">
              <h3 className="text-xl font-semibold">
                {isToday(selectedDate) ? "Today" : format(selectedDate, "MMMM d, yyyy")}
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                {tasksForSelectedDate.length} {tasksForSelectedDate.length === 1 ? "task" : "tasks"}
              </p>
            </div>

            {tasksForSelectedDate.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p className="text-sm">No tasks scheduled for this day</p>
              </div>
            ) : (
              <div className="space-y-3 max-w-2xl mx-auto">
                {tasksForSelectedDate.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-start gap-4 p-4 bg-card/40 backdrop-blur-xl border-white/10 rounded-xl hover:bg-card/50 transition-all"
                    data-testid={`task-${task.id}`}
                  >
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={(checked) =>
                        handleTaskComplete(task.id, checked as boolean)
                      }
                      data-testid={`checkbox-task-${task.id}`}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-medium text-base ${
                          task.completed ? "line-through text-muted-foreground" : ""
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">
                          {task.description}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
