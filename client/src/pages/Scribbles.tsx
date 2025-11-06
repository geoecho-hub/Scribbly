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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-[#111111] mb-2">Scribbles</h1>
          <p className="text-[#4b4b4b]">All your scribbles await here...</p>
        </div>
        <Button
          onClick={() => setShowNewScribbleDialog(true)}
          className="bg-[#4285f4] hover:bg-[#4285f4]/90"
        >
          <PlusIcon className="mr-2 h-4 w-4" />
          New Scribble
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading scribbles...</div>
      ) : scribbles.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No scribbles yet. Click "New Scribble" to create your first one!
        </div>
      ) : (
        <div className="grid gap-4">
          {scribbles.map((scribble) => (
            <ScribbleCard key={scribble.id} scribble={scribble} />
          ))}
        </div>
      )}

      <ScribbleDialog open={showNewScribbleDialog} onOpenChange={setShowNewScribbleDialog} />
    </div>
  );
};
