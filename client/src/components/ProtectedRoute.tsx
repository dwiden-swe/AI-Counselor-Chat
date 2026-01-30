import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect } from "wouter";
import { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
  minStage?: number;
}

export function ProtectedRoute({ children, minStage = 1 }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  // Ensure user follows the linear flow
  // If user is at stage 1, they MUST complete onboarding
  if (user.currentStage === 1 && window.location.pathname !== "/onboarding") {
    return <Redirect to="/onboarding" />;
  }

  // If page requires higher stage than user has, redirect back
  if (minStage > user.currentStage) {
    // Determine appropriate fallback based on current stage
    if (user.currentStage === 1) return <Redirect to="/onboarding" />;
    if (user.currentStage >= 2) return <Redirect to="/dashboard" />;
  }

  return <>{children}</>;
}
