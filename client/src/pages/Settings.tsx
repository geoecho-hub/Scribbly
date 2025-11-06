import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/hooks/use-toast";

export function Settings() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [autoSummaries, setAutoSummaries] = useState(() => 
    localStorage.getItem("autoSummaries") === "true"
  );
  const [taskReminders, setTaskReminders] = useState(() => 
    localStorage.getItem("taskReminders") === "true"
  );
  const [dailySummary, setDailySummary] = useState(() => 
    localStorage.getItem("dailySummary") === "true"
  );

  useEffect(() => {
    localStorage.setItem("autoSummaries", String(autoSummaries));
  }, [autoSummaries]);

  useEffect(() => {
    localStorage.setItem("taskReminders", String(taskReminders));
  }, [taskReminders]);

  useEffect(() => {
    localStorage.setItem("dailySummary", String(dailySummary));
  }, [dailySummary]);

  const handleDarkModeToggle = (checked: boolean) => {
    setTheme(checked ? "dark" : "light");
    toast({
      title: "Theme Updated",
      description: `Switched to ${checked ? "dark" : "light"} mode`,
    });
  };

  const handleAutoSummariesToggle = (checked: boolean) => {
    setAutoSummaries(checked);
    toast({
      title: "Setting Updated",
      description: `Auto-generate summaries ${checked ? "enabled" : "disabled"}`,
    });
  };

  const handleTaskRemindersToggle = (checked: boolean) => {
    setTaskReminders(checked);
    toast({
      title: "Notifications Updated",
      description: `Task reminders ${checked ? "enabled" : "disabled"}`,
    });
  };

  const handleDailySummaryToggle = (checked: boolean) => {
    setDailySummary(checked);
    toast({
      title: "Notifications Updated",
      description: `Daily summary ${checked ? "enabled" : "disabled"}`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize how Scribbly looks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Dark Mode</Label>
              <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
            </div>
            <Switch 
              checked={theme === "dark"} 
              onCheckedChange={handleDarkModeToggle}
              data-testid="switch-dark-mode"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Settings</CardTitle>
          <CardDescription>Configure AI features</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-generate Summaries</Label>
              <p className="text-sm text-muted-foreground">
                Automatically create AI summaries for new scribbles
              </p>
            </div>
            <Switch 
              checked={autoSummaries} 
              onCheckedChange={handleAutoSummariesToggle}
              data-testid="switch-auto-summaries"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage your notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Task Reminders</Label>
              <p className="text-sm text-muted-foreground">Get notified about upcoming tasks</p>
            </div>
            <Switch 
              checked={taskReminders} 
              onCheckedChange={handleTaskRemindersToggle}
              data-testid="switch-task-reminders"
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Daily Summary</Label>
              <p className="text-sm text-muted-foreground">Receive a daily summary of your scribbles</p>
            </div>
            <Switch 
              checked={dailySummary} 
              onCheckedChange={handleDailySummaryToggle}
              data-testid="switch-daily-summary"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
          <CardDescription>Application information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Version</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Built with</span>
              <span className="font-medium">React + TypeScript</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">AI Powered by</span>
              <span className="font-medium">OpenAI</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
