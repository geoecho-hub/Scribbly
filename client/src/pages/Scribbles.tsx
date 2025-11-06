import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { ScribbleCard } from "@/components/ScribbleCard";
import { ScribbleDialog } from "@/components/ScribbleDialog";
import { useScribbles } from "@/lib/api";

export const Scribbles = (): JSX.Element => {
  const [showNewScribbleDialog, setShowNewScribbleDialog] = useState(false);
  const { data: scribbles = [], isLoading } = useScribbles();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#111111] dark:text-foreground mb-2">Scribbles</h1>
        <p className="text-[#4b4b4b] dark:text-muted-foreground">All your scribbles await here...</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading scribbles...</div>
      ) : scribbles.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No scribbles yet. Click the + button to create your first one!
        </div>
      ) : (
        <div className="grid gap-4">
          {scribbles.map((scribble) => (
            <ScribbleCard key={scribble.id} scribble={scribble} />
          ))}
        </div>
      )}

      <Button
        onClick={() => setShowNewScribbleDialog(true)}
        className="fixed bottom-20 right-6 md:bottom-8 md:right-8 h-14 w-14 rounded-full bg-[#4285f4] hover:bg-[#4285f4]/90 shadow-lg"
        size="icon"
        data-testid="button-new-scribble"
      >
        <PlusIcon className="h-6 w-6" />
      </Button>

      <ScribbleDialog open={showNewScribbleDialog} onOpenChange={setShowNewScribbleDialog} />
    </div>
  );
};
