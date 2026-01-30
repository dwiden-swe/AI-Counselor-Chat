import { useProfile } from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Award, Target, ArrowUpRight, TrendingUp, Sparkles, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { profile, isLoading } = useProfile();
  const { user } = useAuth();

  if (isLoading) return <DashboardSkeleton />;
  if (!profile) return null;

  // Simple rule-based strength calculation for demo
  const calculateStrength = () => {
    let score = 60; // Base score
    if (profile.gpa.includes("4.0") || parseInt(profile.gpa) > 90) score += 20;
    if (profile.budgetRange === "> $60k") score += 10;
    if (profile.standardizedTests.ielts) score += 10;
    return Math.min(score, 100);
  };

  const strength = calculateStrength();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, {user?.username}. Here's your progress.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Stats Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Strength Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl p-8 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
              <div>
                <h2 className="text-2xl font-bold font-display mb-2">Profile Strength</h2>
                <p className="text-muted-foreground max-w-sm">
                  Based on your GPA, budget, and test scores, your profile is strong for international applications.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-4xl font-bold text-primary">{strength}%</div>
                  <div className="text-sm text-muted-foreground font-medium">Ready for Apply</div>
                </div>
                <div className="w-16 h-16 rounded-full border-4 border-primary/20 flex items-center justify-center relative">
                  <div className="absolute inset-0 border-4 border-primary rounded-full border-l-transparent border-b-transparent rotate-45" />
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats Grid */}
          <div className="grid sm:grid-cols-2 gap-4">
            <StatCard 
              icon={Target} 
              label="Intended Degree" 
              value={profile.intendedDegree}
              color="bg-blue-500/10 text-blue-600" 
            />
            <StatCard 
              icon={Award} 
              label="Target GPA" 
              value={profile.gpa} 
              color="bg-purple-500/10 text-purple-600"
            />
          </div>
        </div>

        {/* Action Column */}
        <div className="space-y-6">
          <Card className="h-full border-none shadow-xl shadow-black/5 bg-gradient-to-br from-gray-900 to-gray-800 text-white overflow-hidden relative group">
             {/* Fancy glowing effect */}
             <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-accent/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
             
             <CardContent className="p-8 h-full flex flex-col justify-between relative z-10">
               <div>
                 <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-6">
                   <Sparkles className="w-6 h-6 text-yellow-300" />
                 </div>
                 <h3 className="text-2xl font-bold font-display mb-2">AI Counsellor</h3>
                 <p className="text-gray-300">
                   Analyze your profile to get personalized university recommendations.
                 </p>
               </div>
               
               <Link href="/counsellor">
                 <button className="w-full py-4 mt-8 rounded-xl bg-white text-gray-900 font-bold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
                   Meet Counsellor <ArrowUpRight className="w-4 h-4" />
                 </button>
               </Link>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any, label: string, value: string, color: string }) {
  return (
    <Card className="border-border/50 hover:border-primary/50 transition-colors">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="text-lg font-bold font-display">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Skeleton className="h-64 w-full rounded-3xl" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    </div>
  );
}
