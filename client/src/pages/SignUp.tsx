import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { EyeIcon, EyeOffIcon, CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const passwordRequirements = [
  { label: "At least 8 characters", check: (pwd: string) => pwd.length >= 8 },
  { label: "One uppercase letter", check: (pwd: string) => /[A-Z]/.test(pwd) },
  { label: "One number", check: (pwd: string) => /[0-9]/.test(pwd) },
];

export function SignUp() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resendCounter, setResendCounter] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const steps = [
    {
      title: "Hey there! What should we call you?!",
      subtitle: "Pick a name, nickname, or superhero alias — your call!",
      illustration: "name-illustration.png",
    },
    {
      title: "Don't be shy",
      subtitle: "Pop in your email so we know it's really you.",
      illustration: "email-illustration.png",
    },
    {
      title: "Let's set a password",
      subtitle: "Make it strong enough to keep out the nosy ones.",
      illustration: "password-illustration.png",
    },
    {
      title: "Mail is on it's way!",
      subtitle: "Open your inbox, click the magic link, and boom — you're in.",
      illustration: "mail-illustration.png",
    },
  ];

  const currentStepData = steps[currentStep];

  useEffect(() => {
    if (currentStep === 3 && !canResend) {
      const timer = setInterval(() => {
        setResendCounter((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [currentStep, canResend]);

  const handleNext = async () => {
    if (currentStep === 0 && !name.trim()) return;
    if (currentStep === 1 && !email.trim()) return;
    if (currentStep === 2) {
      if (!isPasswordValid()) return;
      
      setIsSubmitting(true);
      try {
        const response = await apiRequest("POST", "/api/auth/signup", {
          username: name,
          email,
          password,
        });
        
        if (response.ok) {
          localStorage.setItem("username", name);
          setDirection(1);
          setCurrentStep(3);
        } else {
          const data = await response.json();
          toast({
            title: "Error",
            description: data.message || "Failed to create account",
            variant: "destructive",
          });
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Something went wrong",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setDirection(1);
    setCurrentStep(currentStep + 1);
  };

  const handlePrevious = () => {
    if (currentStep > 0 && currentStep < 3) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleResend = () => {
    if (canResend) {
      setResendCounter(60);
      setCanResend(false);
    }
  };

  const handleLogin = () => {
    setLocation("/login");
  };

  const isPasswordValid = () => {
    return passwordRequirements.every((req) => req.check(password));
  };

  const getPasswordStrength = () => {
    const passed = passwordRequirements.filter((req) => req.check(password)).length;
    if (passed === 0) return { label: "", color: "" };
    if (passed === 1) return { label: "Weak", color: "text-red-500" };
    if (passed === 2) return { label: "Medium", color: "text-yellow-500" };
    return { label: "Strong", color: "text-green-500" };
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.9,
    }),
  };

  const strength = getPasswordStrength();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="pt-6 md:pt-8 px-8 md:px-12 pb-4 md:pb-6 h-[600px] md:h-[700px] bg-card/40 backdrop-blur-xl border-white/10 flex flex-col">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentStep}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 260, damping: 20 },
                opacity: { duration: 0.3 },
                scale: { duration: 0.3 },
              }}
              className="flex flex-col h-full"
            >
              <div className="flex-[0_0_35%] min-h-[200px] md:min-h-[240px] w-full rounded-2xl bg-muted/30 flex items-center justify-center overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <p className="text-sm">{currentStepData.illustration}</p>
                    <p className="text-xs mt-2">Illustration placeholder</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 md:space-y-5 text-left mt-8 md:mt-10">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{currentStepData.title}</h1>
                <p className="text-base md:text-lg leading-7 md:leading-8 text-muted-foreground/90">
                  {currentStepData.subtitle}
                </p>
              </div>

              <div className="flex-1" />

              <div className="space-y-4">
                {currentStep === 0 && (
                  <div className="space-y-2">
                    <Input
                      type="text"
                      placeholder="Username"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleNext()}
                      autoFocus
                      className="h-12"
                      data-testid="input-name"
                    />
                  </div>
                )}

                {currentStep === 1 && (
                  <div className="space-y-2">
                    <Input
                      type="email"
                      placeholder="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleNext()}
                      autoFocus
                      className="h-12"
                      data-testid="input-email"
                    />
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-4">
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleNext()}
                        autoFocus
                        className="h-12 pr-10"
                        data-testid="input-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        data-testid="button-toggle-password"
                      >
                        {showPassword ? (
                          <EyeOffIcon className="h-5 w-5" />
                        ) : (
                          <EyeIcon className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    {password && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            Password strength:
                          </span>
                          <span className={cn("text-sm font-medium", strength.color)}>
                            {strength.label}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {passwordRequirements.map((req, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm">
                              <div
                                className={cn(
                                  "h-4 w-4 rounded-full flex items-center justify-center transition-colors",
                                  req.check(password)
                                    ? "bg-green-500 text-white"
                                    : "bg-muted"
                                )}
                              >
                                {req.check(password) && (
                                  <CheckIcon className="h-3 w-3" />
                                )}
                              </div>
                              <span
                                className={cn(
                                  "transition-colors",
                                  req.check(password)
                                    ? "text-foreground"
                                    : "text-muted-foreground"
                                )}
                              >
                                {req.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="space-y-4">
                    <Button
                      onClick={handleLogin}
                      className="w-full h-12 bg-primary hover:bg-primary/90"
                      data-testid="button-login"
                    >
                      Go to Login
                    </Button>
                    <div className="flex items-center justify-between">
                      <Button
                        onClick={handleResend}
                        variant="link"
                        className="p-0 h-auto text-sm"
                        disabled={!canResend}
                        data-testid="button-resend"
                      >
                        Didn't get the email? Resend
                      </Button>
                      {!canResend && (
                        <span className="text-sm text-muted-foreground">
                          {resendCounter}s
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {currentStep < 3 && (
                  <div className="space-y-3">
                    <Button
                      onClick={handleNext}
                      disabled={
                        (currentStep === 0 && !name.trim()) ||
                        (currentStep === 1 && !email.trim()) ||
                        (currentStep === 2 && !isPasswordValid()) ||
                        isSubmitting
                      }
                      className="w-full h-12 bg-primary hover:bg-primary/90"
                      data-testid="button-next"
                    >
                      {isSubmitting ? "Creating account..." : "Continue"}
                    </Button>
                    {currentStep > 0 && (
                      <Button
                        onClick={handlePrevious}
                        variant="ghost"
                        className="w-full h-12"
                        disabled={isSubmitting}
                        data-testid="button-back"
                      >
                        Back
                      </Button>
                    )}
                    {currentStep === 0 && (
                      <Button
                        onClick={() => setLocation("/login")}
                        variant="ghost"
                        className="w-full h-12"
                        data-testid="button-login-link"
                      >
                        I already have an account
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
}
