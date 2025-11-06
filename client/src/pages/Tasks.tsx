import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskDialog } from "@/components/TaskDialog";
import { useTasks, useUpdateTask, useDeleteTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { AlertCircleIcon, CalendarIcon, TrashIcon, Edit2Icon } from "lucide-react";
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
      await deleteTaskMutation.mutateAsync({ id: deleteTaskId } as any);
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

  const importantTasks = allTasks.filter((t) => t.priority === "important" && !t.completed);
  const upcomingTasks = allTasks.filter((t) => t.dueDate && !t.completed);
  const completedTasks = allTasks.filter((t) => t.completed);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#111111] dark:text-foreground mb-2">Tasks</h1>
        <p className="text-[#4b4b4b] dark:text-muted-foreground">Manage all your tasks in one place</p>
      </div>

      {importantTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircleIcon className="h-5 w-5 text-orange-500" />
                Important
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {importantTasks.map((task, index) => (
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
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {upcomingTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5 text-[#4285f4]" />
                Upcoming
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {upcomingTasks.map((task, index) => (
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
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {completedTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Completed</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {completedTasks.map((task, index) => (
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
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {allTasks.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No tasks yet. Click the + button to create one!
        </div>
      )}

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
  onEdit,
  onDelete,
}: {
  task: any;
  onComplete: (id: string, completed: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-3 p-3 bg-[#f8f8f8] dark:bg-card rounded-lg">
      <Checkbox checked={task.completed} onCheckedChange={(checked) => onComplete(task.id, checked as boolean)} />
      <div className="flex-1">
        <p className={`${task.completed ? "line-through text-muted-foreground" : ""}`}>{task.title}</p>
        {task.description && (
          <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
        )}
      </div>
      {task.priority === "important" && (
        <Badge variant="outline" className="flex items-center gap-1 border-orange-500 text-orange-500">
          <AlertCircleIcon className="h-3 w-3" />
          Important
        </Badge>
      )}
      {task.dueDate && (
        <Badge variant="outline" className="flex items-center gap-1">
          <CalendarIcon className="h-3 w-3" />
          {format(new Date(task.dueDate), "MMM d")}
        </Badge>
      )}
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
