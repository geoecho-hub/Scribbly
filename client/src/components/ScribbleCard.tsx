import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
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
import { Button } from "@/components/ui/button";
import { ScribbleDialog } from "./ScribbleDialog";
import { useDeleteScribble, useGenerateSummary } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { 
  MoreVerticalIcon, 
  Edit2Icon, 
  TrashIcon, 
  SparklesIcon,
} from "lucide-react";
import type { Scribble } from "@shared/schema";

interface ScribbleCardProps {
  scribble: Scribble;
}

export function ScribbleCard({ scribble }: ScribbleCardProps) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const { toast } = useToast();
  const deleteMutation = useDeleteScribble();
  const generateSummaryMutation = useGenerateSummary();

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

  return (
    <>
      <Card className="w-full bg-white dark:bg-[#1a1a1a] rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm">
        <CardContent className="flex flex-col gap-4 p-4">
          <div className="flex items-start justify-between w-full gap-3">
            <h3 className="flex-1 font-semibold text-black dark:text-white text-lg leading-6">
              {scribble.title}
            </h3>
            <div className="flex items-center gap-2 flex-shrink-0">
              {scribble.aiSummary && (
                <Badge className="inline-flex gap-1.5 px-2.5 py-1 bg-blue-50 dark:bg-blue-950 rounded-lg items-center h-auto border-0">
                  <SparklesIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="font-medium text-blue-600 dark:text-blue-400 text-xs leading-none">
                    AI
                  </span>
                </Badge>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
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

          <Separator className="w-full h-px bg-gray-200 dark:bg-gray-800" />

          <div className="w-full">
            {scribble.aiSummary ? (
              <p className="w-full font-normal text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                {scribble.aiSummary}
              </p>
            ) : (
              <p className="w-full font-normal text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                {scribble.content}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <ScribbleDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        scribble={scribble}
      />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Scribble</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this scribble? This action cannot be undone.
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
    </>
  );
}
