import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { EyeIcon, EyeOffIcon, Mail } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { SiApple } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import loginIllustration from "@assets/(Essential) - Workspace work home 1_1762458996790.png";

export function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login } = useAuth();
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

  if (showEmailForm) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col h-full min-h-screen px-6"
        >
          {/* Header at Top */}
          <div className="pt-16 md:pt-20 pb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-left mb-3">Welcome Back</h1>
            <p className="text-lg text-muted-foreground text-left">Sign in to continue to Scribbly</p>
          </div>

          {/* Form */}
          <div className="space-y-5 flex-1">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-base">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-14 text-base rounded-xl"
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-base">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-14 text-base rounded-xl pr-12"
                  data-testid="input-password"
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
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Buttons at Bottom */}
          <form onSubmit={handleSubmit} className="pb-8 md:pb-10 space-y-3">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-14 bg-primary hover:bg-primary/90 text-base font-medium rounded-xl"
              data-testid="button-submit"
            >
              {isSubmitting ? "Signing in..." : "Sign In"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowEmailForm(false)}
              className="w-full h-14 text-base rounded-xl"
              data-testid="button-back"
            >
              Back to login options
            </Button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col px-6">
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
      <div className="pb-8 md:pb-10 space-y-3">
        <Button
          onClick={() => setShowEmailForm(true)}
          variant="outline"
          className="w-full h-14 text-base font-medium rounded-xl border-2"
          data-testid="button-email-login"
        >
          <Mail className="h-5 w-5 mr-2" />
          Log in with Email
        </Button>

        <Button
          onClick={handleGoogleLogin}
          variant="outline"
          className="w-full h-14 text-base font-medium rounded-xl border-2"
          data-testid="button-google-login"
        >
          <FcGoogle className="h-5 w-5 mr-2" />
          Log in with Google
        </Button>

        <Button
          onClick={handleAppleLogin}
          variant="outline"
          className="w-full h-14 text-base font-medium rounded-xl border-2"
          data-testid="button-apple-login"
        >
          <SiApple className="h-5 w-5 mr-2" />
          Log in with Apple
        </Button>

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
