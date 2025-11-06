import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useScribbles, useGenerateSummary } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { SparklesIcon, Loader2Icon } from "lucide-react";

export function AI() {
  const { data: scribbles = [] } = useScribbles();
  const generateSummaryMutation = useGenerateSummary();
  const { toast } = useToast();
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const scribblesWithoutSummary = scribbles.filter((s) => !s.aiSummary);
  const scribblesWithSummary = scribbles.filter((s) => s.aiSummary);

  const handleGenerateSummary = async (scribbleId: string) => {
    setGeneratingId(scribbleId);
    try {
      await generateSummaryMutation.mutateAsync(scribbleId);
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
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#111111] mb-2">AI Assistant</h1>
        <p className="text-[#4b4b4b]">Let AI help you summarize your scribbles</p>
      </div>

      {scribblesWithoutSummary.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Generate Summaries</h2>
          <div className="grid gap-4">
            {scribblesWithoutSummary.map((scribble) => (
              <Card key={scribble.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{scribble.title}</span>
                    <Button
                      onClick={() => handleGenerateSummary(scribble.id)}
                      disabled={generatingId === scribble.id}
                      className="bg-[#4285f4] hover:bg-[#4285f4]/90"
                    >
                      {generatingId === scribble.id ? (
                        <>
                          <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <SparklesIcon className="mr-2 h-4 w-4" />
                          Generate Summary
                        </>
                      )}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-[#4b4b4b] line-clamp-3">{scribble.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {scribblesWithSummary.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">AI Summaries</h2>
          <div className="grid gap-4">
            {scribblesWithSummary.map((scribble) => (
              <Card key={scribble.id} className="bg-[#f8f8f8]">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{scribble.title}</span>
                    <Badge className="bg-[#4285f4] hover:bg-[#4285f4]/90">
                      <SparklesIcon className="mr-1 h-3 w-3" />
                      AI Summary
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-[#111111] font-medium mb-2">{scribble.aiSummary}</p>
                  <details className="mt-3">
                    <summary className="text-sm text-[#4b4b4b] cursor-pointer">
                      View original content
                    </summary>
                    <p className="text-[#4b4b4b] mt-2 text-sm">{scribble.content}</p>
                  </details>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleGenerateSummary(scribble.id)}
                    disabled={generatingId === scribble.id}
                    className="mt-3"
                  >
                    {generatingId === scribble.id ? (
                      <>
                        <Loader2Icon className="mr-2 h-3 w-3 animate-spin" />
                        Regenerating...
                      </>
                    ) : (
                      "Regenerate"
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {scribbles.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No scribbles yet. Create some scribbles first to use AI features!
        </div>
      )}
    </div>
  );
}
