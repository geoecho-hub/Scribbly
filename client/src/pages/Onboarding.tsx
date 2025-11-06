import { useState } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import onboarding1 from "@assets/1_1762458557344.png";
import onboarding2 from "@assets/2_1762458557344.png";
import onboarding3 from "@assets/3_1762458557344.png";
import onboarding4 from "@assets/4_1762458557345.png";

const onboardingScreens = [
  {
    id: 1,
    title: "Welcome to Your Space",
    description: "All your notes, tasks, and ideas — neatly organized in one clean place.",
    image: onboarding1,
  },
  {
    id: 2,
    title: "Focus Without Clutter",
    description: "A minimal workspace that helps you get things done, distraction-free.",
    image: onboarding2,
  },
  {
    id: 3,
    title: "Meet your AI helper",
    description: "Let our AI give you suggestions, summaries, and smart reminders — all in one place.",
    image: onboarding3,
  },
  {
    id: 4,
    title: "Ready, Set, Create!",
    description: "Start building your personal productivity hub in just a few taps.",
    image: onboarding4,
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
      x: direction > 0 ? "100%" : "-100%",
      opacity: 1,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? "100%" : "-100%",
      opacity: 1,
    }),
  };

  return (
    <div 
      className="min-h-screen bg-background flex flex-col"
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
            x: { type: "tween", ease: "easeInOut", duration: 0.4 },
          }}
          className="px-6 pt-12 md:pt-16"
        >
          {/* Image at Top - fills screen width with margins */}
          <div className="w-full flex items-center justify-center">
            <img 
              src={currentData.image} 
              alt={`Onboarding step ${currentScreen + 1}`}
              className="w-full max-w-[400px] h-auto object-contain dark:invert"
            />
          </div>

          {/* Left-aligned Header and Subheader */}
          <div className="mt-8 md:mt-10 space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-left">
              {currentData.title}
            </h1>
            <p className="text-base md:text-lg leading-7 text-muted-foreground text-left">
              {currentData.description}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Indicator - stays visible at all times */}
      <div className="px-6 mt-6 flex-shrink-0">
        <div className="flex gap-2">
          {onboardingScreens.map((_, index) => (
            <motion.div
              key={index}
              initial={false}
              animate={{
                width: index === currentScreen ? 32 : 8,
              }}
              transition={{
                duration: 0.25,
                ease: "easeInOut",
              }}
              className={`h-2 rounded-full transition-colors duration-250 ${
                index === currentScreen ? "bg-primary" : "bg-muted-foreground/30"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Spacer to push buttons to bottom */}
      <div className="flex-1" />

      {/* Buttons at Bottom with spacing */}
      <div className="px-6 pb-8 md:pb-10 space-y-3">
        <Button
          onClick={isLastScreen ? handleGetStarted : handleNext}
          className="w-full h-14 bg-primary hover:bg-primary/90 text-base font-medium rounded-xl"
          data-testid="button-get-started"
        >
          {isLastScreen ? "Get Started" : "Next"}
        </Button>
        <Button
          onClick={handleLogin}
          variant="ghost"
          className="w-full h-14 text-base rounded-xl"
          data-testid="button-login"
        >
          I already have an account
        </Button>
      </div>
    </div>
  );
}
