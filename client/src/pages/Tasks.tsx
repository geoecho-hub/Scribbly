import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskDialog } from "@/components/TaskDialog";
import { useTasks, useUpdateTask, useDeleteTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { CalendarIcon, TrashIcon, Edit2Icon, MoreVerticalIcon, MapPinIcon, ClockIcon, RepeatIcon } from "lucide-react";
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
import { motion } from "framer-motion";

export function Tasks() {
  const { data: allTasks = [] } = useTasks();
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [deleteTaskId, setDeleteTaskId] = useState<string | undefined>();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();
  const { toast } = useToast();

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

  const activeTasks = allTasks.filter((t) => !t.completed);
  const finishedTasks = allTasks.filter((t) => t.completed);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-3xl font-semibold mb-2">Tasks</h1>
        <p className="text-muted-foreground">Manage your active and finished tasks</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="active" className="button-fill-effect">
              Active ({activeTasks.length})
            </TabsTrigger>
            <TabsTrigger value="finished" className="button-fill-effect">
              Finished ({finishedTasks.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-3">
            {activeTasks.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <p className="text-lg">No active tasks</p>
                <p className="text-sm mt-2">All tasks completed! 🎉</p>
              </div>
            ) : (
              activeTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                >
                  <TaskItem
                    task={task}
                    onComplete={handleTaskComplete}
                    onEdit={() => setEditingTask(task)}
                    onDelete={() => setDeleteTaskId(task.id)}
                  />
                </motion.div>
              ))
            )}
          </TabsContent>

          <TabsContent value="finished" className="space-y-3">
            {finishedTasks.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <p className="text-lg">No finished tasks</p>
                <p className="text-sm mt-2">Complete tasks to see them here</p>
              </div>
            ) : (
              finishedTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                >
                  <TaskItem
                    task={task}
                    onComplete={handleTaskComplete}
                    onEdit={() => setEditingTask(task)}
                    onDelete={() => setDeleteTaskId(task.id)}
                  />
                </motion.div>
              ))
            )}
          </TabsContent>
        </Tabs>
      </motion.div>

      {editingTask && (
        <TaskDialog
          open={true}
          onOpenChange={(open) => !open && setEditingTask(undefined)}
          task={editingTask}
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
            <AlertDialogAction onClick={handleTaskDelete} className="bg-destructive text-destructive-foreground button-fill-effect">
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
  onEdit,
  onDelete,
}: {
  task: any;
  onComplete: (id: string, completed: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-3 p-4 bg-card rounded-xl hover:shadow-sm transition-shadow border border-border">
      <Checkbox 
        checked={task.completed} 
        onCheckedChange={(checked) => onComplete(task.id, checked as boolean)}
        data-testid={`checkbox-task-${task.id}`}
      />
      <div className="flex-1">
        <p className={`font-medium ${task.completed ? "line-through text-muted-foreground" : ""}`}>
          {task.title}
        </p>
        {task.description && (
          <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-3 mt-2">
          {task.dueDate && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <ClockIcon className="h-3 w-3" />
              {format(new Date(task.dueDate), "MMM d")}
              {task.dueTime && ` at ${task.dueTime}`}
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
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8 button-fill-effect" data-testid={`button-task-menu-${task.id}`}>
            <MoreVerticalIcon className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onEdit} data-testid={`button-edit-task-${task.id}`}>
            <Edit2Icon className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDelete} className="text-destructive" data-testid={`button-delete-task-${task.id}`}>
            <TrashIcon className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
