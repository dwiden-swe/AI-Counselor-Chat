import { useUniversities, useUserUniversities } from "@/hooks/use-universities";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Loader2, Lock, Bookmark, MapPin, TrendingUp, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Universities() {
  const { data: universities, isLoading: isLoadingUnis } = useUniversities();
  const { userUniversities, isLoading: isLoadingUserUnis, actionUniversity, isActionPending } = useUserUniversities();
  const { user } = useAuth();

  if (isLoadingUnis || isLoadingUserUnis) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>;

  const getStatus = (uniId: number) => {
    return userUniversities?.find(uu => uu.universityId === uniId)?.status;
  };

  const hasLocked = userUniversities?.some(uu => uu.status === 'locked');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-display font-bold">University Recommendations</h1>
          <p className="text-muted-foreground mt-1">Shortlist your favorites. Lock one to start your application.</p>
        </div>
        {hasLocked && (
          <Link href="/application">
            <Button className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20">
              Go to Application
            </Button>
          </Link>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {universities?.map((uni, idx) => {
          const status = getStatus(uni.id);
          const isShortlisted = status === 'shortlisted';
          const isLocked = status === 'locked';

          // Dummy classification logic for UI richness
          const type = idx % 3 === 0 ? "Dream" : idx % 3 === 1 ? "Target" : "Safe";
          const typeColor = type === "Dream" ? "bg-purple-100 text-purple-700 border-purple-200" :
                           type === "Target" ? "bg-blue-100 text-blue-700 border-blue-200" :
                           "bg-green-100 text-green-700 border-green-200";

          return (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={uni.id} 
              className={cn(
                "glass-card rounded-2xl p-6 transition-all duration-300 border-2",
                isLocked ? "border-primary shadow-2xl shadow-primary/10 ring-2 ring-primary/20" : "border-transparent hover:border-border"
              )}
            >
              <div className="flex justify-between items-start mb-4">
                <Badge variant="outline" className={cn("font-semibold", typeColor)}>
                  {type}
                </Badge>
                <div className="bg-muted px-2 py-1 rounded text-xs font-mono">Rank #{uni.ranking}</div>
              </div>

              <h3 className="text-xl font-bold font-display mb-1">{uni.name}</h3>
              <div className="flex items-center text-muted-foreground text-sm mb-4">
                <MapPin className="w-3.5 h-3.5 mr-1" />
                {uni.location}, {uni.country}
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
                 <div className="bg-muted/30 p-2 rounded flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-muted-foreground" />
                    <span>{uni.costLevel} Cost</span>
                 </div>
                 <div className="bg-muted/30 p-2 rounded flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    <span>{uni.acceptanceRate} Acceptance</span>
                 </div>
              </div>

              <div className="flex gap-2 mt-auto">
                {isLocked ? (
                   <Button disabled className="w-full bg-primary/10 text-primary border border-primary/20 font-bold">
                     <Lock className="w-4 h-4 mr-2" /> Locked for Application
                   </Button>
                ) : (
                  <>
                    <Button 
                      variant={isShortlisted ? "secondary" : "outline"}
                      className="flex-1"
                      onClick={() => actionUniversity({ universityId: uni.id, status: 'shortlisted' })}
                      disabled={isActionPending}
                    >
                      {isShortlisted ? "Shortlisted" : "Shortlist"}
                    </Button>
                    
                    {isShortlisted && !hasLocked && (
                      <Button 
                        className="flex-1"
                        onClick={() => actionUniversity({ universityId: uni.id, status: 'locked' })}
                        disabled={isActionPending}
                      >
                        <Lock className="w-4 h-4 mr-2" /> Lock
                      </Button>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
