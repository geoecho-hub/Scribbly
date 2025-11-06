import { useState, useEffect } from "react";
import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Scribbles } from "@/pages/Scribbles";
import { Tasks } from "@/pages/Tasks";
import { AI } from "@/pages/AI";
import { Calendar } from "@/pages/Calendar";
import { Settings } from "@/pages/Settings";
import { Onboarding } from "@/components/Onboarding";
import { Edit2Icon, CheckSquareIcon, SparklesIcon, CalendarIcon, SettingsIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Scribbles", path: "/", icon: Edit2Icon },
  { name: "Tasks", path: "/tasks", icon: CheckSquareIcon },
  { name: "Calendar", path: "/calendar", icon: CalendarIcon },
  { name: "AI", path: "/ai", icon: SparklesIcon },
  { name: "Settings", path: "/settings", icon: SettingsIcon },
];

function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <img src="/figmaAssets/vector.svg" alt="Logo" className="h-6 w-6" />
              <h1 className="text-2xl font-bold text-foreground">Scribbly</h1>
            </div>
            <nav className="hidden md:flex gap-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                return (
                  <Link key={item.path} href={item.path}>
                    <span
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors cursor-pointer",
                        isActive
                          ? "bg-[#4285f4] text-white"
                          : "text-foreground hover:bg-secondary"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{item.name}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8">
        {children}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border z-10">
        <div className="flex justify-around items-center h-16">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path}>
                <span
                  className={cn(
                    "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors cursor-pointer",
                    isActive ? "text-[#4285f4]" : "text-gray-600"
                  )}
                >
                  <Icon className={cn("h-6 w-6", isActive && "stroke-[2.5]")} />
                  <span className="text-xs font-medium">{item.name}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function Router() {
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const hasCompletedOnboarding = localStorage.getItem("onboarding_completed");
    if (!hasCompletedOnboarding) {
      setShowOnboarding(true);
    }
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem("onboarding_completed", "true");
    setShowOnboarding(false);
  };

  return (
    <>
      {showOnboarding && <Onboarding onComplete={handleOnboardingComplete} />}
      <Layout>
        <Switch>
          <Route path="/" component={Scribbles} />
          <Route path="/tasks" component={Tasks} />
          <Route path="/calendar" component={Calendar} />
          <Route path="/ai" component={AI} />
          <Route path="/settings" component={Settings} />
          <Route component={() => <div className="text-center py-12">404 Not Found</div>} />
        </Switch>
      </Layout>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
