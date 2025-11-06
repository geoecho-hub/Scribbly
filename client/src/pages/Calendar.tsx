import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useTasks, useUpdateTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { format, isSameDay, startOfMonth, endOfMonth, isToday } from "date-fns";
import { CalendarIcon, CheckCircle2Icon, CircleIcon } from "lucide-react";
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

  const activeTasks = tasksForSelectedDate.filter(t => !t.completed);
  const completedTasks = tasksForSelectedDate.filter(t => t.completed);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold mb-2">Calendar</h1>
        <p className="text-muted-foreground">View and manage your tasks by date</p>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Calendar Section - Left Side */}
        <div className="lg:col-span-2">
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2 text-lg font-semibold">
                <CalendarIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                {format(currentMonth, "MMMM yyyy")}
              </div>
            </CardHeader>
            <CardContent className="pb-6">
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
                  background: #4285f4;
                }
                .rdp {
                  width: 100%;
                  --rdp-cell-size: 40px;
                  --rdp-accent-color: #4285f4;
                }
                .rdp-months {
                  width: 100%;
                }
                .rdp-month {
                  width: 100%;
                }
                .rdp-table {
                  width: 100%;
                  table-layout: fixed;
                }
                .rdp-head_cell {
                  font-weight: 600;
                  color: hsl(var(--muted-foreground));
                  font-size: 0.75rem;
                  padding: 0.5rem 0;
                  text-align: center;
                  text-transform: uppercase;
                }
                .rdp-cell {
                  padding: 0.15rem;
                  text-align: center;
                }
                .rdp-day {
                  width: 36px;
                  height: 36px;
                  border-radius: 8px;
                  font-size: 0.875rem;
                  transition: all 0.15s ease;
                  margin: 0 auto;
                }
                .rdp-day:hover:not(.rdp-day_selected):not(.rdp-day_disabled) {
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
                  border: 1.5px solid #4285f4;
                }
                .rdp-day_disabled {
                  opacity: 0.3;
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
        </div>

        {/* Tasks Section - Right Side */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                {isToday(selectedDate) ? "Today's Tasks" : format(selectedDate, "EEEE, MMMM d")}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {tasksForSelectedDate.length} total · {activeTasks.length} active · {completedTasks.length} done
              </p>
            </div>
          </div>

          {tasksForSelectedDate.length === 0 ? (
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardContent className="py-16 text-center">
                <CalendarIcon className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-20" />
                <p className="text-muted-foreground">No tasks scheduled for this day</p>
                <p className="text-sm text-muted-foreground/70 mt-1">Add a task with a due date to see it here</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {/* Active Tasks */}
              {activeTasks.length > 0 && (
                <div className="space-y-2">
                  {activeTasks.map((task, index) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                    >
                      <Card className="border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={task.completed}
                              onCheckedChange={(checked) =>
                                handleTaskComplete(task.id, checked as boolean)
                              }
                              data-testid={`checkbox-task-${task.id}`}
                              className="mt-0.5"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm leading-snug">{task.title}</p>
                              {task.description && (
                                <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                                  {task.description}
                                </p>
                              )}
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant="secondary" className="text-xs">
                                  {task.priority}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Completed Tasks */}
              {completedTasks.length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">
                    Completed
                  </p>
                  {completedTasks.map((task, index) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: (activeTasks.length + index) * 0.03 }}
                    >
                      <Card className="border border-gray-200 dark:border-gray-800 bg-muted/30">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={task.completed}
                              onCheckedChange={(checked) =>
                                handleTaskComplete(task.id, checked as boolean)
                              }
                              data-testid={`checkbox-task-${task.id}`}
                              className="mt-0.5"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm leading-snug line-through text-muted-foreground">
                                {task.title}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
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
