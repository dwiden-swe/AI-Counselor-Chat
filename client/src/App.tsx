import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";

import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Onboarding from "@/pages/Onboarding";
import Dashboard from "@/pages/Dashboard";
import Counsellor from "@/pages/Counsellor";
import Universities from "@/pages/Universities";
import Application from "@/pages/Application";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <>
      <Navigation />
      <Switch>
        {/* Public Routes */}
        <Route path="/" component={Landing} />
        <Route path="/login" component={Login} />

        {/* Protected Routes with Stage Enforcement */}
        <Route path="/onboarding">
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        </Route>

        <Route path="/dashboard">
          <ProtectedRoute minStage={2}>
            <Dashboard />
          </ProtectedRoute>
        </Route>

        <Route path="/counsellor">
          <ProtectedRoute minStage={2}>
            <Counsellor />
          </ProtectedRoute>
        </Route>

        <Route path="/universities">
          <ProtectedRoute minStage={4}>
            <Universities />
          </ProtectedRoute>
        </Route>

        <Route path="/application">
          <ProtectedRoute minStage={5}>
            <Application />
          </ProtectedRoute>
        </Route>

        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
