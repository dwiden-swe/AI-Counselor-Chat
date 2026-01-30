import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useProfile } from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Counsellor() {
  const { profile } = useProfile();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (step < 3) {
      const timer = setTimeout(() => setStep(prev => prev + 1), 1500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleProceed = () => {
    // In a real app, we would fire a mutation to update stage here
    // For now, we assume the user clicking this implies readiness
    setLocation("/universities");
  };

  if (!profile) return null;

  const insights = [
    { title: "Academic Fit", desc: "Your GPA is competitive for Top 50 universities globally." },
    { title: "Budget Analysis", desc: `Your budget of ${profile.budgetRange} aligns well with public universities in ${profile.preferredCountries[0]}.` },
    { title: "Program Match", desc: `Strong potential for ${profile.intendedDegree} programs based on your background.` }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 text-primary mb-6 relative">
          <BrainCircuit className="w-10 h-10" />
          {step < 3 && (
            <div className="absolute inset-0 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          )}
        </div>
        <h1 className="text-3xl font-display font-bold mb-2">
          {step < 3 ? "Analyzing your profile..." : "Analysis Complete"}
        </h1>
        <p className="text-muted-foreground">
          Our AI is evaluating your academic history against university criteria.
        </p>
      </div>

      <div className="space-y-4 max-w-2xl mx-auto">
        <AnimatePresence>
          {step >= 1 && (
            <InsightCard delay={0} title={insights[0].title} desc={insights[0].desc} />
          )}
          {step >= 2 && (
            <InsightCard delay={0.2} title={insights[1].title} desc={insights[1].desc} />
          )}
          {step >= 3 && (
            <InsightCard delay={0.4} title={insights[2].title} desc={insights[2].desc} />
          )}
        </AnimatePresence>
      </div>

      {step >= 3 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="mt-12 text-center"
        >
          <Button 
            onClick={handleProceed}
            size="lg"
            className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/25 hover:scale-105 transition-transform"
          >
            View Recommendations <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </motion.div>
      )}
    </div>
  );
}

function InsightCard({ title, desc, delay }: { title: string, desc: string, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="p-6 rounded-2xl bg-card border border-border shadow-sm flex items-start gap-4"
    >
      <div className="mt-1 p-1 bg-green-100 dark:bg-green-900 rounded-full text-green-600 dark:text-green-400">
        <CheckCircle2 className="w-5 h-5" />
      </div>
      <div>
        <h3 className="font-bold font-display text-lg">{title}</h3>
        <p className="text-muted-foreground">{desc}</p>
      </div>
    </motion.div>
  );
}
