import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import logoImage from "@assets/Logo_1762460700234.png";
import { PenLineIcon, CheckSquareIcon, SparklesIcon } from "lucide-react";
import { motion } from "framer-motion";

export function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full text-center space-y-8"
      >
        <div className="flex justify-center mb-8">
          <img src={logoImage} alt="Scribbly Logo" className="h-20 w-auto dark:invert" />
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight">
            Welcome to Scribbly
          </h1>
          <p className="text-xl text-muted-foreground">
            Your intelligent productivity companion powered by AI
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <Card className="p-6 bg-card/40 backdrop-blur-xl border-white/10">
            <PenLineIcon className="h-12 w-12 text-[#4285f4] mb-4 mx-auto" />
            <h3 className="font-semibold mb-2">Quick Notes</h3>
            <p className="text-sm text-muted-foreground">
              Capture your thoughts instantly with scribbles
            </p>
          </Card>

          <Card className="p-6 bg-card/40 backdrop-blur-xl border-white/10">
            <CheckSquareIcon className="h-12 w-12 text-[#4285f4] mb-4 mx-auto" />
            <h3 className="font-semibold mb-2">Smart Tasks</h3>
            <p className="text-sm text-muted-foreground">
              Organize and track your work efficiently
            </p>
          </Card>

          <Card className="p-6 bg-card/40 backdrop-blur-xl border-white/10">
            <SparklesIcon className="h-12 w-12 text-[#4285f4] mb-4 mx-auto" />
            <h3 className="font-semibold mb-2">AI Assistant</h3>
            <p className="text-sm text-muted-foreground">
              Get intelligent suggestions and insights
            </p>
          </Card>
        </div>

        <div className="mt-12">
          <Button
            size="lg"
            className="text-lg px-8 py-6 bg-[#4285f4] hover:bg-[#4285f4]/90"
            onClick={handleLogin}
            data-testid="button-login"
          >
            Log In with Replit
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            Sign in with your Replit account to get started
          </p>
        </div>
      </motion.div>
    </div>
  );
}
