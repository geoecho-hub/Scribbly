import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useScribbles, useUpdateTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { format, isSameDay, startOfMonth, endOfMonth } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon, CalendarIcon } from "lucide-react";
import type { Task } from "@shared/schema";

export function Calendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const { data: scribbles = [] } = useScribbles();
  const updateTaskMutation = useUpdateTask();
  const { toast } = useToast();

  const allTasks = scribbles.flatMap((scribble) =>
    (scribble as any).tasks?.map((task: Task) => ({
      ...task,
      scribbleTitle: scribble.title,
      scribbleId: scribble.id,
    })) || []
  );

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

  const modifiersStyles = {
    hasTasks: {
      fontWeight: "bold",
      position: "relative" as const,
    },
  };

  const modifiersClassNames = {
    hasTasks: "has-tasks",
  };

  const upcomingTasks = tasksWithDueDates
    .filter((t) => !t.completed && new Date(t.dueDate!) >= new Date())
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#111111] mb-2">Calendar</h1>
        <p className="text-[#4b4b4b]">View and manage your tasks by date</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-[#4285f4]" />
              {format(currentMonth, "MMMM yyyy")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <style>{`
              .has-tasks::after {
                content: '';
                position: absolute;
                bottom: 2px;
                left: 50%;
                transform: translateX(-50%);
                width: 4px;
                height: 4px;
                border-radius: 50%;
                background-color: #4285f4;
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
              }
            `}</style>
            <CalendarComponent
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              month={currentMonth}
              onMonthChange={setCurrentMonth}
              modifiers={modifiers}
              modifiersStyles={modifiersStyles}
              modifiersClassNames={modifiersClassNames}
              className="rounded-md border"
              data-testid="calendar-component"
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>
                {format(selectedDate, "MMMM d, yyyy")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {tasksForSelectedDate.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No tasks for this date</p>
              ) : (
                <div className="space-y-3">
                  {tasksForSelectedDate.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 p-3 bg-[#f8f8f8] rounded-lg"
                      data-testid={`task-${task.id}`}
                    >
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={(checked) =>
                          handleTaskComplete(task.id, checked as boolean)
                        }
                        data-testid={`checkbox-task-${task.id}`}
                      />
                      <div className="flex-1">
                        <p
                          className={`${
                            task.completed ? "line-through text-gray-500" : "text-gray-900"
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-sm text-gray-500">{task.scribbleTitle}</p>
                      </div>
                      {task.favorite && (
                        <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                          Favorite
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingTasks.length === 0 ? (
                <p className="text-center text-gray-500 py-4">No upcoming tasks</p>
              ) : (
                <div className="space-y-2">
                  {upcomingTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-2 hover:bg-gray-50 rounded"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">{task.title}</p>
                        <p className="text-xs text-gray-500">{task.scribbleTitle}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {format(new Date(task.dueDate!), "MMM d")}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
