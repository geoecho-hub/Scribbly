import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";

const onboardingScreens = [
  {
    id: 1,
    title: "Welcome to Your Space",
    description: "All your notes, tasks, and ideas — neatly organized in one clean place.",
    image: "ob1.png",
  },
  {
    id: 2,
    title: "Focus Without Clutter",
    description: "A minimal workspace that helps you get things done, distraction-free.",
    image: "ob1-1.png",
  },
  {
    id: 3,
    title: "Meet your AI helper",
    description: "Let our AI give you suggestions, summaries, and smart reminders — all in one place.",
    image: "ob3.png",
  },
  {
    id: 4,
    title: "Ready, Set, Create!",
    description: "Start building your personal productivity hub in just a few taps.",
    image: "ob4.png",
  },
];

export function Onboarding() {
  const [currentScreen, setCurrentScreen] = useState(0);
  const [direction, setDirection] = useState(0);
  const [, setLocation] = useLocation();
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const currentData = onboardingScreens[currentScreen];
  const isLastScreen = currentScreen === onboardingScreens.length - 1;

  const handleNext = () => {
    if (currentScreen < onboardingScreens.length - 1) {
      setDirection(1);
      setCurrentScreen(currentScreen + 1);
    }
  };

  const handlePrevious = () => {
    if (currentScreen > 0) {
      setDirection(-1);
      setCurrentScreen(currentScreen - 1);
    }
  };

  const handleGetStarted = () => {
    localStorage.setItem("onboarding_completed", "true");
    setLocation("/signup");
  };

  const handleLogin = () => {
    localStorage.setItem("onboarding_completed", "true");
    setLocation("/login");
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 75) {
      handleNext();
    }

    if (touchStart - touchEnd < -75) {
      handlePrevious();
    }
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md h-[600px] md:h-[700px] bg-card/40 backdrop-blur-xl border-white/10 overflow-hidden">
        <div
          className="pt-6 md:pt-8 px-8 md:px-12 pb-4 md:pb-6 h-full flex flex-col"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentScreen}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 260, damping: 20 },
                opacity: { duration: 0.3 },
              }}
              className="flex flex-col h-full"
            >
              <div className="flex-[0_0_40%] min-h-[220px] md:min-h-[260px] w-full rounded-2xl bg-muted/30 flex items-center justify-center overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <p className="text-sm">{currentData.image}</p>
                    <p className="text-xs mt-2">Image placeholder</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 md:space-y-5 text-left mt-10 md:mt-12">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{currentData.title}</h1>
                <p className="text-base md:text-lg leading-7 md:leading-8 text-muted-foreground/90">
                  {currentData.description}
                </p>
              </div>

              <div className="flex-1" />

              <div className="mt-auto flex flex-col gap-6 md:gap-8">
                <div className="flex justify-center gap-3">
                  {onboardingScreens.map((_, index) => (
                    <div
                      key={index}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        index === currentScreen
                          ? "w-8 bg-primary"
                          : "w-2 bg-muted"
                      }`}
                    />
                  ))}
                </div>

                <div className="space-y-4 md:space-y-5 pt-2 md:pt-3">
                  <Button
                    onClick={isLastScreen ? handleGetStarted : handleNext}
                    className="w-full h-12 bg-primary hover:bg-primary/90 text-base font-medium"
                    data-testid="button-get-started"
                  >
                    {isLastScreen ? "Get Started" : "Next"}
                  </Button>
                  <Button
                    onClick={handleLogin}
                    variant="ghost"
                    className="w-full h-12 text-base"
                    data-testid="button-login"
                  >
                    I already have an account
                  </Button>
                </div>

                {currentScreen > 0 && (
                  <div className="flex justify-between pt-4">
                    <Button
                      onClick={handlePrevious}
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10"
                      data-testid="button-previous"
                    >
                      <ChevronLeftIcon className="h-6 w-6" />
                    </Button>
                    {!isLastScreen && (
                      <Button
                        onClick={handleNext}
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10"
                        data-testid="button-next"
                      >
                        <ChevronRightIcon className="h-6 w-6" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Card>
    </div>
  );
}
