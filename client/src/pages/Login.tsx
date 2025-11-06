import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { EyeIcon, EyeOffIcon, Mail, ChevronLeft, Moon, Sun } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { SiApple } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/ThemeProvider";
import loginIllustration from "@assets/(Essential) - Workspace work home 1_1762458996790.png";
import emailIllustration from "@assets/6_1762459327484.png";
import passwordIllustration from "@assets/7_1762459327484.png";

export function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login } = useAuth();
  const { theme, setTheme } = useTheme();
  const [loginStep, setLoginStep] = useState(0); // 0 = main, 1 = email, 2 = password
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEmailContinue = () => {
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }
    setLoginStep(2);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      toast({
        title: "Password Required",
        description: "Please enter your password.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      setLocation("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    toast({
      title: "Coming Soon",
      description: "Google login will be available soon!",
    });
  };

  const handleAppleLogin = () => {
    toast({
      title: "Coming Soon",
      description: "Apple login will be available soon!",
    });
  };

  // Email input step
  if (loginStep === 1) {
    return (
      <div className="min-h-screen bg-background flex flex-col px-6 relative">
        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="absolute top-6 right-6 p-2 rounded-lg hover:bg-muted transition-colors"
          data-testid="button-theme-toggle"
        >
          {theme === "dark" ? (
            <Sun className="h-5 w-5 text-muted-foreground" />
          ) : (
            <Moon className="h-5 w-5 text-muted-foreground" />
          )}
        </button>

        <motion.div
          key="email-step"
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ 
            duration: 0.3,
            ease: [0.22, 1, 0.36, 1], // Smoother easing
          }}
          className="pt-12 md:pt-16"
        >
            {/* Back button */}
            <button
              onClick={() => setLoginStep(0)}
              className="mb-10 text-muted-foreground hover:text-foreground"
              data-testid="button-back"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Illustration */}
            <div className="w-full flex items-center justify-center mb-8">
              <img 
                src={emailIllustration} 
                alt="Email illustration" 
                className="w-full max-w-[280px] h-auto object-contain dark:invert"
              />
            </div>

            {/* Heading and Subheading */}
            <div className="space-y-3 mb-8">
              <h1 className="text-4xl md:text-5xl font-bold text-left">
                Let's find your scribbles.
              </h1>
              <p className="text-lg text-muted-foreground text-left">
                Type in your email so we know it's really you.
              </p>
            </div>

            {/* Email Input */}
            <div className="mb-8">
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleEmailContinue()}
                className="h-14 text-base rounded-xl"
                data-testid="input-email"
                autoFocus
              />
            </div>
          </motion.div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Continue Button */}
        <div className="pb-8 md:pb-10">
          <Button
            onClick={handleEmailContinue}
            className="w-full h-14 bg-primary hover:bg-primary/90 text-base font-medium rounded-xl"
            data-testid="button-continue"
          >
            Continue
          </Button>
        </div>
      </div>
    );
  }

  // Password input step
  if (loginStep === 2) {
    return (
      <div className="min-h-screen bg-background flex flex-col px-6 relative">
        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="absolute top-6 right-6 p-2 rounded-lg hover:bg-muted transition-colors"
          data-testid="button-theme-toggle"
        >
          {theme === "dark" ? (
            <Sun className="h-5 w-5 text-muted-foreground" />
          ) : (
            <Moon className="h-5 w-5 text-muted-foreground" />
          )}
        </button>

        <motion.div
          key="password-step"
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ 
            duration: 0.3,
            ease: [0.22, 1, 0.36, 1], // Smoother easing
          }}
          className="pt-12 md:pt-16"
        >
            {/* Back button */}
            <button
              onClick={() => setLoginStep(1)}
              className="mb-10 text-muted-foreground hover:text-foreground"
              data-testid="button-back"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Illustration */}
            <div className="w-full flex items-center justify-center mb-8">
              <img 
                src={passwordIllustration} 
                alt="Password illustration" 
                className="w-full max-w-[280px] h-auto object-contain dark:invert"
              />
            </div>

            {/* Heading and Subheading */}
            <div className="space-y-3 mb-8">
              <h1 className="text-4xl md:text-5xl font-bold text-left">
                Okay, secret time.
              </h1>
              <p className="text-lg text-muted-foreground text-left">
                Your password, please.
              </p>
            </div>

            {/* Password Input */}
            <div className="mb-8">
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handlePasswordSubmit(e)}
                  className="h-14 text-base rounded-xl pr-12"
                  data-testid="input-password"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  data-testid="button-toggle-password"
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Login Button */}
        <form onSubmit={handlePasswordSubmit} className="pb-8 md:pb-10">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-14 bg-primary hover:bg-primary/90 text-base font-medium rounded-xl"
            data-testid="button-submit"
          >
            {isSubmitting ? "Logging in..." : "Log In"}
          </Button>
        </form>
      </div>
    );
  }

  // Main login screen (step 0)
  return (
    <div className="min-h-screen bg-background flex flex-col px-6 relative">
      {/* Theme Toggle */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="absolute top-6 right-6 p-2 rounded-lg hover:bg-muted transition-colors"
        data-testid="button-theme-toggle"
      >
        {theme === "dark" ? (
          <Sun className="h-5 w-5 text-muted-foreground" />
        ) : (
          <Moon className="h-5 w-5 text-muted-foreground" />
        )}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="pt-12 md:pt-16"
      >
        {/* Illustration at Top */}
        <div className="w-full flex items-center justify-center mb-8">
          <img 
            src={loginIllustration} 
            alt="Login illustration" 
            className="w-full max-w-[400px] h-auto object-contain dark:invert"
          />
        </div>

        {/* Heading and Subheading */}
        <div className="space-y-3 mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-left">
            Hey, we saved your seat.
          </h1>
          <p className="text-lg text-muted-foreground text-left">
            Your notes and tasks are right where you left them. Don't worry, we didn't peek.
          </p>
        </div>
      </motion.div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Login Options at Bottom */}
      <div className="pb-8 md:pb-10 space-y-4">
        {/* Email Login */}
        <Button
          onClick={() => setLoginStep(1)}
          variant="outline"
          className="w-full h-14 text-base font-medium rounded-xl border-2"
          data-testid="button-email-login"
        >
          <Mail className="h-5 w-5 mr-2" />
          Log in with Email
        </Button>

        {/* Separator */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-px bg-border" />
          <span className="text-sm text-muted-foreground">or</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Social Login Icons */}
        <div className="flex gap-3">
          <Button
            onClick={handleGoogleLogin}
            variant="outline"
            className="flex-1 h-14 rounded-xl border-2"
            data-testid="button-google-login"
          >
            <FcGoogle className="h-6 w-6" />
          </Button>

          <Button
            onClick={handleAppleLogin}
            variant="outline"
            className="flex-1 h-14 rounded-xl border-2"
            data-testid="button-apple-login"
          >
            <SiApple className="h-6 w-6" />
          </Button>
        </div>

        {/* Sign Up Link */}
        <Button
          variant="ghost"
          onClick={() => setLocation("/signup")}
          className="w-full h-14 text-base rounded-xl"
          data-testid="button-signup"
        >
          Don't have an account? Sign up
        </Button>
      </div>
    </div>
  );
}
