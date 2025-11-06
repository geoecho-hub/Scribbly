import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskDialog } from "@/components/TaskDialog";
import { QuickAddTask } from "@/components/QuickAddTask";
import { useScribbles, useUpdateTask, useDeleteTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { StarIcon, CalendarIcon, TrashIcon, Edit2Icon } from "lucide-react";
import { format } from "date-fns";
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
import { MoreVerticalIcon } from "lucide-react";

export function Tasks() {
  const { data: scribbles = [] } = useScribbles();
  const [editingTask, setEditingTask] = useState<{ task: Task; scribbleId: string } | undefined>();
  const [deleteTaskId, setDeleteTaskId] = useState<{ id: string; scribbleId: string } | undefined>();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();
  const { toast } = useToast();

  const allTasks = scribbles.flatMap((scribble) =>
    (scribble as any).tasks?.map((task: Task) => ({
      ...task,
      scribbleTitle: scribble.title,
      scribbleId: scribble.id,
    })) || []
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

  const handleTaskFavorite = async (taskId: string, favorite: boolean) => {
    try {
      await updateTaskMutation.mutateAsync({ id: taskId, data: { favorite } });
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
      await deleteTaskMutation.mutateAsync(deleteTaskId);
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

  const favoriteTasks = allTasks.filter((t) => t.favorite);
  const upcomingTasks = allTasks.filter((t) => t.dueDate && !t.completed);
  const completedTasks = allTasks.filter((t) => t.completed);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-[#111111] mb-2">Tasks</h1>
          <p className="text-[#4b4b4b]">Manage all your tasks in one place</p>
        </div>
        <QuickAddTask />
      </div>

      {favoriteTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <StarIcon className="h-5 w-5 text-yellow-500 fill-yellow-500" />
              Favorites
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {favoriteTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onComplete={handleTaskComplete}
                onFavorite={handleTaskFavorite}
                onEdit={() => setEditingTask({ task, scribbleId: task.scribbleId })}
                onDelete={() => setDeleteTaskId({ id: task.id, scribbleId: task.scribbleId })}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {upcomingTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-[#4285f4]" />
              Upcoming
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onComplete={handleTaskComplete}
                onFavorite={handleTaskFavorite}
                onEdit={() => setEditingTask({ task, scribbleId: task.scribbleId })}
                onDelete={() => setDeleteTaskId({ id: task.id, scribbleId: task.scribbleId })}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {completedTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Completed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {completedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onComplete={handleTaskComplete}
                onFavorite={handleTaskFavorite}
                onEdit={() => setEditingTask({ task, scribbleId: task.scribbleId })}
                onDelete={() => setDeleteTaskId({ id: task.id, scribbleId: task.scribbleId })}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {allTasks.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No tasks yet. Create a scribble and add tasks to it!
        </div>
      )}

      {editingTask && (
        <TaskDialog
          open={true}
          onOpenChange={(open) => !open && setEditingTask(undefined)}
          scribbleId={editingTask.scribbleId}
          task={editingTask.task}
        />
      )}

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
}

function TaskItem({
  task,
  onComplete,
  onFavorite,
  onEdit,
  onDelete,
}: {
  task: any;
  onComplete: (id: string, completed: boolean) => void;
  onFavorite: (id: string, favorite: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-3 p-3 bg-[#f8f8f8] rounded-lg">
      <Checkbox checked={task.completed} onCheckedChange={(checked) => onComplete(task.id, checked as boolean)} />
      <div className="flex-1">
        <p className={`${task.completed ? "line-through text-gray-500" : "text-gray-900"}`}>{task.title}</p>
        <p className="text-sm text-gray-500">{task.scribbleTitle}</p>
      </div>
      {task.dueDate && (
        <Badge variant="outline" className="flex items-center gap-1">
          <CalendarIcon className="h-3 w-3" />
          {format(new Date(task.dueDate), "MMM d")}
        </Badge>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => onFavorite(task.id, !task.favorite)}
      >
        <StarIcon className={`h-4 w-4 ${task.favorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreVerticalIcon className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onEdit}>
            <Edit2Icon className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDelete} className="text-destructive">
            <TrashIcon className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
