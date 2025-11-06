import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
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
import { Checkbox } from "@/components/ui/checkbox";
import { TaskDialog } from "./TaskDialog";
import { ScribbleDialog } from "./ScribbleDialog";
import { useDeleteScribble, useGenerateSummary, useTasks, useUpdateTask, useDeleteTask } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { 
  MoreVerticalIcon, 
  Edit2Icon, 
  TrashIcon, 
  SparklesIcon, 
  StarIcon,
  CalendarIcon,
} from "lucide-react";
import { format } from "date-fns";
import type { Scribble, Task } from "@shared/schema";

interface ScribbleCardProps {
  scribble: Scribble;
}

export function ScribbleCard({ scribble }: ScribbleCardProps) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [deleteTaskId, setDeleteTaskId] = useState<string | undefined>();
  
  const { toast } = useToast();
  const deleteMutation = useDeleteScribble();
  const generateSummaryMutation = useGenerateSummary();
  const { data: tasks = [] } = useTasks(scribble.id);
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(scribble.id);
      toast({
        title: "Success",
        description: "Scribble deleted successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete scribble",
        variant: "destructive",
      });
    }
  };

  const handleGenerateSummary = async () => {
    try {
      await generateSummaryMutation.mutateAsync(scribble.id);
      toast({
        title: "Success",
        description: "AI summary generated successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to generate summary",
        variant: "destructive",
      });
    }
  };

  const handleTaskComplete = async (taskId: string, completed: boolean) => {
    try {
      await updateTaskMutation.mutateAsync({
        id: taskId,
        data: { completed },
      });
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
      await updateTaskMutation.mutateAsync({
        id: taskId,
        data: { favorite },
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update task",
        variant: "destructive",
      });
    }
  };

  const handleTaskEdit = (task: Task) => {
    setEditingTask(task);
    setShowTaskDialog(true);
  };

  const handleTaskDelete = async (taskId: string) => {
    try {
      await deleteTaskMutation.mutateAsync({ id: taskId, scribbleId: scribble.id });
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

  return (
    <>
      <Card className="w-full bg-[#f8f8f8] dark:bg-[#1a1a1a] rounded-xl overflow-hidden border-0">
        <CardContent className="flex flex-col gap-2.5 p-2.5">
          <div className="flex items-center justify-between w-full">
            <h3 className="flex-1 font-medium text-black dark:text-white text-base leading-6">
              {scribble.title}
            </h3>
            <div className="flex items-center gap-2">
              {scribble.aiSummary && (
                <Badge className="inline-flex gap-2 px-2 py-1 bg-white dark:bg-[#2a2a2a] rounded-xl items-center h-auto border-0">
                  <SparklesIcon className="w-[14.4px] h-4 text-[rgba(66,133,244,0.8)]" />
                  <span className="font-medium text-[rgba(66,133,244,0.8)] text-sm leading-5">
                    AI Suggested
                  </span>
                </Badge>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <MoreVerticalIcon className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
                    <Edit2Icon className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleGenerateSummary} disabled={generateSummaryMutation.isPending}>
                    <SparklesIcon className="mr-2 h-4 w-4" />
                    {generateSummaryMutation.isPending ? "Generating..." : "Generate AI Summary"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowDeleteDialog(true)} className="text-destructive">
                    <TrashIcon className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <Separator className="w-full h-px" />

          <div className="flex flex-col items-end gap-4 w-full">
            {scribble.aiSummary ? (
              <p className="w-full font-normal text-[#4b4b4b] dark:text-[#b0b0b0] text-sm leading-5">
                {scribble.aiSummary}
              </p>
            ) : (
              <p className="w-full font-normal text-[#4b4b4b] dark:text-[#b0b0b0] text-sm leading-5">
                {scribble.content}
              </p>
            )}
            
            {tasks.length > 0 && (
              <div className="flex flex-col gap-2 w-full">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-2 w-full bg-white dark:bg-[#2a2a2a] p-2 rounded-lg">
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={(checked) => handleTaskComplete(task.id, checked as boolean)}
                    />
                    <span className={`flex-1 text-sm ${task.completed ? 'line-through text-gray-500 dark:text-gray-400' : 'text-black dark:text-white'}`}>
                      {task.title}
                    </span>
                    {task.dueDate && (
                      <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                        <CalendarIcon className="h-3 w-3" />
                        {format(new Date(task.dueDate), "MMM d")}
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => handleTaskFavorite(task.id, !task.favorite)}
                    >
                      <StarIcon className={`h-4 w-4 ${task.favorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <MoreVerticalIcon className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleTaskEdit(task)}>
                          <Edit2Icon className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setDeleteTaskId(task.id)} className="text-destructive">
                          <TrashIcon className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            )}
            
            <div className="flex items-center justify-end gap-2.5 w-full">
              <button 
                onClick={() => {
                  setEditingTask(undefined);
                  setShowTaskDialog(true);
                }}
                className="font-medium text-[rgba(66,133,244,0.8)] dark:text-[rgba(100,160,255,0.9)] text-sm leading-5 underline h-auto"
              >
                Add Task
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ScribbleDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        scribble={scribble}
      />

      <TaskDialog
        open={showTaskDialog}
        onOpenChange={(open) => {
          setShowTaskDialog(open);
          if (!open) setEditingTask(undefined);
        }}
        scribbleId={scribble.id}
        task={editingTask}
      />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Scribble</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this scribble? This action cannot be undone and will also delete all associated tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
            <AlertDialogAction 
              onClick={() => deleteTaskId && handleTaskDelete(deleteTaskId)} 
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
