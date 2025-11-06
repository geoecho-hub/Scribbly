import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { 
  UserCircle2Icon, BellIcon, SunIcon, MoonIcon, SaveIcon, FileTextIcon, MicIcon,
  LogOut, Shield, HelpCircle, Info, ChevronRightIcon
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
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

export function Profile() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const { logout, user } = useAuth();
  const [, setLocation] = useLocation();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [username, setUsername] = useState(user?.username || localStorage.getItem("username") || "User");
  const [notifications, setNotifications] = useState(
    localStorage.getItem("notifications") !== "false"
  );
  const [aiSuggestions, setAiSuggestions] = useState(
    localStorage.getItem("aiSuggestions") !== "false"
  );
  const [autoSummaries, setAutoSummaries] = useState(
    localStorage.getItem("autoSummaries") !== "false"
  );
  const [voiceInput, setVoiceInput] = useState(
    localStorage.getItem("voiceInput") !== "false"
  );

  const handleSaveProfile = () => {
    localStorage.setItem("username", username);
    toast({
      title: "Profile saved",
      description: "Your profile has been updated successfully",
    });
  };

  const handleNotificationsToggle = (checked: boolean) => {
    setNotifications(checked);
    localStorage.setItem("notifications", String(checked));
    toast({
      title: checked ? "Notifications enabled" : "Notifications disabled",
      description: checked
        ? "You will receive task reminders"
        : "You won't receive task reminders",
    });
  };

  const handleAISuggestionsToggle = (checked: boolean) => {
    setAiSuggestions(checked);
    localStorage.setItem("aiSuggestions", String(checked));
    toast({
      title: checked ? "AI suggestions enabled" : "AI suggestions disabled",
      description: checked
        ? "AI will analyze your scribbles"
        : "AI suggestions are turned off",
    });
  };

  const handleAutoSummariesToggle = (checked: boolean) => {
    setAutoSummaries(checked);
    localStorage.setItem("autoSummaries", String(checked));
    toast({
      title: checked ? "Auto-summaries enabled" : "Auto-summaries disabled",
      description: checked
        ? "AI will automatically summarize your scribbles"
        : "Auto-summaries are turned off",
    });
  };

  const handleVoiceInputToggle = (checked: boolean) => {
    setVoiceInput(checked);
    localStorage.setItem("voiceInput", String(checked));
    toast({
      title: checked ? "Voice input enabled" : "Voice input disabled",
      description: checked
        ? "You can use voice to create scribbles"
        : "Voice input is turned off",
    });
  };

  const handleThemeToggle = (checked: boolean) => {
    setTheme(checked ? "dark" : "light");
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/login");
    toast({
      title: "Logged out",
      description: "You have been logged out successfully",
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-3xl font-semibold mb-2">Profile</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card className="bg-card/40 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Update your personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-[#4285f4] text-white text-2xl">
                  <UserCircle2Icon className="h-12 w-12" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <Label htmlFor="username">Display Name</Label>
                <div className="flex gap-2">
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your name"
                    data-testid="input-username"
                  />
                  <Button onClick={handleSaveProfile} data-testid="button-save-profile">
                    <SaveIcon className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <Card className="bg-card/40 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Customize your experience</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {theme === "dark" ? (
                  <MoonIcon className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <SunIcon className="h-5 w-5 text-muted-foreground" />
                )}
                <div>
                  <Label htmlFor="dark-mode">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Switch between light and dark themes
                  </p>
                </div>
              </div>
              <Switch
                id="dark-mode"
                checked={theme === "dark"}
                onCheckedChange={handleThemeToggle}
                data-testid="switch-dark-mode"
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BellIcon className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="notifications">Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive reminders for due tasks
                  </p>
                </div>
              </div>
              <Switch
                id="notifications"
                checked={notifications}
                onCheckedChange={handleNotificationsToggle}
                data-testid="switch-notifications"
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <svg
                  className="h-5 w-5 text-muted-foreground"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
                <div>
                  <Label htmlFor="ai-suggestions">AI Task Suggestions</Label>
                  <p className="text-sm text-muted-foreground">
                    Let AI analyze your scribbles for task ideas
                  </p>
                </div>
              </div>
              <Switch
                id="ai-suggestions"
                checked={aiSuggestions}
                onCheckedChange={handleAISuggestionsToggle}
                data-testid="switch-ai-suggestions"
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileTextIcon className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="auto-summaries">Auto-Summaries</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically generate AI summaries for scribbles
                  </p>
                </div>
              </div>
              <Switch
                id="auto-summaries"
                checked={autoSummaries}
                onCheckedChange={handleAutoSummariesToggle}
                data-testid="switch-auto-summaries"
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MicIcon className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="voice-input">Voice Input</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable voice-to-text for creating scribbles
                  </p>
                </div>
              </div>
              <Switch
                id="voice-input"
                checked={voiceInput}
                onCheckedChange={handleVoiceInputToggle}
                data-testid="switch-voice-input"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <Card className="bg-card/40 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle>About & Support</CardTitle>
            <CardDescription>App information and help</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            <Button
              variant="ghost"
              className="w-full justify-between h-14"
              onClick={() => toast({
                title: "Privacy Policy",
                description: "Opening privacy policy...",
              })}
              data-testid="button-privacy"
            >
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <span>Privacy Policy</span>
              </div>
              <ChevronRightIcon className="h-5 w-5 text-muted-foreground" />
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-between h-14"
              onClick={() => toast({
                title: "Terms of Service",
                description: "Opening terms of service...",
              })}
              data-testid="button-terms"
            >
              <div className="flex items-center gap-3">
                <FileTextIcon className="h-5 w-5 text-muted-foreground" />
                <span>Terms of Service</span>
              </div>
              <ChevronRightIcon className="h-5 w-5 text-muted-foreground" />
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-between h-14"
              onClick={() => toast({
                title: "Help & Support",
                description: "Need help? Contact us at support@scribbly.app",
              })}
              data-testid="button-help"
            >
              <div className="flex items-center gap-3">
                <HelpCircle className="h-5 w-5 text-muted-foreground" />
                <span>Help & Support</span>
              </div>
              <ChevronRightIcon className="h-5 w-5 text-muted-foreground" />
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-between h-14"
              onClick={() => toast({
                title: "App Info",
                description: "Scribbly v1.0.0 - Your productivity companion",
              })}
              data-testid="button-about"
            >
              <div className="flex items-center gap-3">
                <Info className="h-5 w-5 text-muted-foreground" />
                <span>About Scribbly</span>
              </div>
              <ChevronRightIcon className="h-5 w-5 text-muted-foreground" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <Button
          variant="destructive"
          className="w-full h-14 text-base"
          onClick={() => setShowLogoutDialog(true)}
          data-testid="button-logout"
        >
          <LogOut className="h-5 w-5 mr-2" />
          Log Out
        </Button>
      </motion.div>

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
            <AlertDialogDescription>
              You'll need to sign in again to access your scribbles and tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-logout">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-logout"
            >
              Log Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
