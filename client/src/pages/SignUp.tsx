import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { EyeIcon, EyeOffIcon, CheckIcon, Moon, Sun, PartyPopper } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/ThemeProvider";
import nameIllustration from "@assets/name-illustration.png_1762458486073.png";
import emailIllustration from "@assets/email-illustration.pn_1762458486072.png";
import passwordIllustration from "@assets/password-illustration.png_1762458486073.png";
import mailIllustration from "@assets/mail-illustration.png_1762458486073.png";

const passwordRequirements = [
  { label: "At least 8 characters", check: (pwd: string) => pwd.length >= 8 },
  { label: "One uppercase letter", check: (pwd: string) => /[A-Z]/.test(pwd) },
  { label: "One number", check: (pwd: string) => /[0-9]/.test(pwd) },
];

export function SignUp() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { signup } = useAuth();
  const { theme, setTheme } = useTheme();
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
    },
    {
      title: "Don't be shy",
      subtitle: "Pop in your email so we know it's really you.",
    },
    {
      title: "Let's set a password",
      subtitle: "Make it strong enough to keep out the nosy ones.",
    },
    {
      title: "You're all set!",
      subtitle: "Welcome aboard! Your account is ready to go.",
    },
    {
      title: "Mail is on its way!",
      subtitle: "Open your inbox, click the magic link, and boom — you're in.",
    },
  ];

  const currentStepData = steps[currentStep];

  useEffect(() => {
    if (currentStep === 4 && !canResend) {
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
        await signup(name, email, password);
        setDirection(1);
        setCurrentStep(3); // Go to confirmation screen
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to create account",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (currentStep === 3) {
      // Move from confirmation to email verification
      setDirection(1);
      setCurrentStep(4);
      return;
    }

    setDirection(1);
    setCurrentStep(currentStep + 1);
  };

  const handlePrevious = () => {
    if (currentStep > 0 && currentStep < 4) {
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
      x: direction > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? "100%" : "-100%",
      opacity: 0,
    }),
  };

  const strength = getPasswordStrength();

  const showIndicator = currentStep === 1 || currentStep === 2;

  return (
    <div className="min-h-screen bg-background flex flex-col px-6 relative">
      {/* Theme Toggle */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="absolute top-6 right-6 p-2 rounded-lg hover:bg-muted transition-colors z-10"
        data-testid="button-theme-toggle"
      >
        {theme === "dark" ? (
          <Sun className="h-5 w-5 text-muted-foreground" />
        ) : (
          <Moon className="h-5 w-5 text-muted-foreground" />
        )}
      </button>

      <AnimatePresence initial={false} custom={direction} mode="wait">
        <motion.div
          key={currentStep}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.3 },
            opacity: { duration: 0.2 },
          }}
          className="pt-16 md:pt-20"
        >
          {/* Header */}
          <div className="space-y-3">
            <h1 className="text-4xl md:text-5xl font-bold text-left">
              {currentStepData.title}
            </h1>
            <p className="text-lg text-muted-foreground text-left">
              {currentStepData.subtitle}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Indicator - only show for email and password steps */}
      {showIndicator && (
        <div className="mt-6 flex-shrink-0 min-h-[8px]">
          <div className="flex gap-2">
            {[1, 2].map((index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ease-out ${
                  index === currentStep 
                    ? "w-8 bg-primary" 
                    : "w-2 bg-muted-foreground/30"
                }`}
              />
            ))}
          </div>
        </div>
      )}
      {!showIndicator && <div className="mt-6 min-h-[8px]" />}

      {/* Input Section */}
      <div className="space-y-5 flex-1 mt-8">
        {currentStep === 0 && (
          <>
            <div className="w-full flex items-center justify-center mb-8">
              <img 
                src={nameIllustration} 
                alt="Name illustration" 
                className="w-full max-w-[280px] h-auto object-contain dark:invert"
              />
            </div>
            <Input
              type="text"
              placeholder="Username"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleNext()}
              autoFocus
              className="h-14 text-base rounded-xl"
              data-testid="input-name"
            />
          </>
        )}

        {currentStep === 1 && (
          <>
            <div className="w-full flex items-center justify-center mb-8">
              <img 
                src={emailIllustration} 
                alt="Email illustration" 
                className="w-full max-w-[280px] h-auto object-contain dark:invert"
              />
            </div>
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleNext()}
              autoFocus
              className="h-14 text-base rounded-xl"
              data-testid="input-email"
            />
          </>
        )}

        {currentStep === 2 && (
          <div className="space-y-5">
            <div className="w-full flex items-center justify-center mb-6">
              <img 
                src={passwordIllustration} 
                alt="Password illustration" 
                className="w-full max-w-[280px] h-auto object-contain dark:invert"
              />
            </div>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleNext()}
                    autoFocus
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
                {password && (
                  <div className="space-y-3">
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
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <PartyPopper className="h-12 w-12 text-primary" />
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="flex flex-col items-center justify-center py-8">
            <img 
              src={mailIllustration} 
              alt="Email sent illustration" 
              className="w-full max-w-[300px] h-auto object-contain dark:invert"
            />
          </div>
        )}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Buttons at Bottom */}
      <div className="pb-8 md:pb-10 space-y-3">
        {currentStep === 3 ? (
          <>
            <Button
              onClick={handleNext}
              className="w-full h-14 bg-primary hover:bg-primary/90 text-base font-medium rounded-xl"
              data-testid="button-next"
            >
              Continue
            </Button>
          </>
        ) : currentStep === 4 ? (
          <>
            <Button
              onClick={handleLogin}
              className="w-full h-14 bg-primary hover:bg-primary/90 text-base font-medium rounded-xl"
              data-testid="button-login"
            >
              Go to Login
            </Button>
            <Button
              onClick={handleResend}
              variant="ghost"
              className="w-full h-14 text-base rounded-xl"
              disabled={!canResend}
              data-testid="button-resend"
            >
              {canResend ? "Resend email" : `Resend in ${resendCounter}s`}
            </Button>
          </>
        ) : (
          <>
            <Button
              onClick={handleNext}
              disabled={
                (currentStep === 0 && !name.trim()) ||
                (currentStep === 1 && !email.trim()) ||
                (currentStep === 2 && !isPasswordValid()) ||
                isSubmitting
              }
              className="w-full h-14 bg-primary hover:bg-primary/90 text-base font-medium rounded-xl"
              data-testid="button-next"
            >
              {isSubmitting ? "Creating account..." : "Continue"}
            </Button>
            {currentStep > 0 && currentStep < 3 && (
              <Button
                onClick={handlePrevious}
                variant="ghost"
                className="w-full h-14 text-base rounded-xl"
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
                className="w-full h-14 text-base rounded-xl"
                data-testid="button-login-link"
              >
                I already have an account
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
