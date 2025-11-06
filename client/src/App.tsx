import { useEffect, useState } from "react";
import { Switch, Route, Link, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Home } from "@/pages/Home";
import { Scribbles } from "@/pages/Scribbles";
import { Tasks } from "@/pages/Tasks";
import { Calendar } from "@/pages/Calendar";
import { Profile } from "@/pages/Profile";
import { AIChat } from "@/pages/AIChat";
import { Onboarding } from "@/pages/Onboarding";
import { Login } from "@/pages/Login";
import { SignUp } from "@/pages/SignUp";
import { HiOutlineHome, HiHome, HiOutlineCalendar, HiCalendar, HiOutlineChatBubbleLeftRight, HiChatBubbleLeftRight, HiOutlineUser, HiUser } from "react-icons/hi2";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";

const navigation = [
  { name: "Home", path: "/", iconOutline: HiOutlineHome, iconFilled: HiHome },
  { name: "Calendar", path: "/calendar", iconOutline: HiOutlineCalendar, iconFilled: HiCalendar },
  { name: "Scribbly AI", path: "/ai-chat", iconOutline: HiOutlineChatBubbleLeftRight, iconFilled: HiChatBubbleLeftRight },
  { name: "Profile", path: "/profile", iconOutline: HiOutlineUser, iconFilled: HiUser },
];

function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [profilePicture, setProfilePicture] = useState<string | null>(localStorage.getItem("profilePicture"));
  
  useEffect(() => {
    const handleProfilePictureChange = () => {
      setProfilePicture(localStorage.getItem("profilePicture"));
    };
    
    window.addEventListener("profilePictureChanged", handleProfilePictureChange);
    return () => window.removeEventListener("profilePictureChanged", handleProfilePictureChange);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Logo />
            </div>
            <nav className="hidden md:flex gap-1">
              {navigation.map((item) => {
                const isActive = location === item.path;
                const Icon = isActive ? item.iconFilled : item.iconOutline;
                const isProfile = item.path === "/profile";
                const username = localStorage.getItem("username") || "User";
                const initials = username.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
                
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
                      {isProfile ? (
                        <Avatar className="h-5 w-5">
                          {profilePicture ? (
                            <img src={profilePicture} alt="Profile" className="h-full w-full object-cover" />
                          ) : (
                            <AvatarFallback className={cn(
                              "text-xs font-medium",
                              isActive ? "bg-white text-[#4285f4]" : "bg-[#4285f4] text-white"
                            )}>
                              {initials}
                            </AvatarFallback>
                          )}
                        </Avatar>
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                      <span className="font-medium">{item.name}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-8 pb-24 md:pb-8">
        {children}
      </main>
      <div className="md:hidden fixed bottom-16 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent pointer-events-none z-[9]" />
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border z-10">
        <div className="flex justify-around items-center h-16">
          {navigation.map((item) => {
            const isActive = location === item.path;
            const Icon = isActive ? item.iconFilled : item.iconOutline;
            const isProfile = item.path === "/profile";
            const username = localStorage.getItem("username") || "User";
            const initials = username.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
            
            return (
              <Link key={item.path} href={item.path}>
                <span
                  className={cn(
                    "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all duration-300 cursor-pointer",
                    isActive ? "text-[#4285f4]" : "text-muted-foreground"
                  )}
                >
                  {isProfile ? (
                    <Avatar className="h-6 w-6">
                      {profilePicture ? (
                        <img src={profilePicture} alt="Profile" className="h-full w-full object-cover" />
                      ) : (
                        <AvatarFallback className={cn(
                          "text-xs font-medium transition-all duration-300",
                          isActive ? "bg-[#4285f4] text-white scale-110" : "bg-muted text-muted-foreground"
                        )}>
                          {initials}
                        </AvatarFallback>
                      )}
                    </Avatar>
                  ) : (
                    <Icon 
                      className={cn(
                        "h-6 w-6 transition-all duration-300",
                        isActive && "scale-110"
                      )}
                    />
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function ProtectedRoute({ component: Component }: { component: () => JSX.Element }) {
  const { isAuthenticated, loading } = useAuth();
  const [location] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Always start with onboarding
    return <Redirect to="/onboarding" />;
  }

  return <Component />;
}

function Router() {
  const { isAuthenticated, loading } = useAuth();
  const [location] = useLocation();

  useEffect(() => {
    const hasOnboardingCompleted = localStorage.getItem("onboarding_completed");
    if (!loading && isAuthenticated && (location === "/login" || location === "/signup" || (location === "/onboarding" && hasOnboardingCompleted))) {
      window.location.href = "/";
    }
  }, [isAuthenticated, loading, location]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={SignUp} />
      <Route path="/">
        <ProtectedRoute component={() => (
          <Layout>
            <Home />
          </Layout>
        )} />
      </Route>
      <Route path="/scribbles">
        <ProtectedRoute component={() => (
          <Layout>
            <Scribbles />
          </Layout>
        )} />
      </Route>
      <Route path="/tasks">
        <ProtectedRoute component={() => (
          <Layout>
            <Tasks />
          </Layout>
        )} />
      </Route>
      <Route path="/calendar">
        <ProtectedRoute component={() => (
          <Layout>
            <Calendar />
          </Layout>
        )} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={() => (
          <Layout>
            <Profile />
          </Layout>
        )} />
      </Route>
      <Route path="/ai-chat">
        <ProtectedRoute component={() => (
          <Layout>
            <AIChat />
          </Layout>
        )} />
      </Route>
      <Route component={() => <div className="text-center py-12">404 Not Found</div>} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
