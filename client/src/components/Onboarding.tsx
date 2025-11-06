import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Edit2Icon, CheckSquareIcon, SparklesIcon, CalendarIcon } from "lucide-react";

const onboardingSteps = [
  {
    title: "Welcome to Scribbly",
    description: "Your intelligent note-taking companion with AI-powered features to help you stay organized.",
    icon: Edit2Icon,
    color: "#4285f4",
  },
  {
    title: "Capture Your Ideas",
    description: "Create scribbles to jot down your thoughts, ideas, and notes. Organize them with tags and categories.",
    icon: Edit2Icon,
    color: "#34a853",
  },
  {
    title: "Manage Your Tasks",
    description: "Add tasks to your scribbles, set due dates, and mark favorites. Stay on top of everything that matters.",
    icon: CheckSquareIcon,
    color: "#fbbc04",
  },
  {
    title: "AI-Powered Summaries",
    description: "Let AI help you summarize your scribbles and get quick insights from your notes.",
    icon: SparklesIcon,
    color: "#ea4335",
  },
];

interface OnboardingProps {
  onComplete: () => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const step = onboardingSteps[currentStep];
  const Icon = step.icon;

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-md w-full">
        <CardContent className="p-8">
          <div className="flex flex-col items-center text-center space-y-6">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${step.color}20` }}
            >
              <Icon className="w-12 h-12" style={{ color: step.color }} />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-[#111111]">{step.title}</h2>
              <p className="text-[#4b4b4b]">{step.description}</p>
            </div>

            <div className="flex gap-2">
              {onboardingSteps.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 rounded-full transition-all ${
                    index === currentStep ? "w-8 bg-[#4285f4]" : "w-2 bg-gray-300"
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-3 w-full">
              <Button
                variant="outline"
                onClick={handleSkip}
                className="flex-1"
                data-testid="button-skip-onboarding"
              >
                Skip
              </Button>
              <Button
                onClick={handleNext}
                className="flex-1 bg-[#4285f4] hover:bg-[#4285f4]/90"
                data-testid="button-next-onboarding"
              >
                {currentStep < onboardingSteps.length - 1 ? "Next" : "Get Started"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
