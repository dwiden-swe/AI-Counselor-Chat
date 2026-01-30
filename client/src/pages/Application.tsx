import { useUserUniversities } from "@/hooks/use-universities";
import { useTodos } from "@/hooks/use-todos";
import { Loader2, CheckCircle2, Circle, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Application() {
  const { userUniversities } = useUserUniversities();
  const { todos, toggleTodo, generateTodos, isGenerating, isLoading } = useTodos();

  const lockedUni = userUniversities?.find(uu => uu.status === 'locked');

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>;

  const completedCount = todos?.filter(t => t.completed).length || 0;
  const totalCount = todos?.length || 0;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-primary/5 rounded-3xl p-8 mb-10 border border-primary/10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-display font-bold">Application Tracker</h1>
            <p className="text-muted-foreground mt-2 text-lg">
              Target: <span className="font-semibold text-primary">{lockedUni?.university.name || "University"}</span>
            </p>
          </div>
          <div className="w-full md:w-64">
             <div className="flex justify-between text-sm mb-2">
               <span className="font-medium">Overall Progress</span>
               <span className="font-bold">{Math.round(progress)}%</span>
             </div>
             <Progress value={progress} className="h-3" />
          </div>
        </div>
      </div>

      {!todos || todos.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed border-border">
          <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Wand2 className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold font-display mb-2">Generate Your Roadmap</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Our AI will create a personalized checklist for your application to {lockedUni?.university.name}.
          </p>
          <Button 
            size="lg" 
            onClick={() => generateTodos()} 
            disabled={isGenerating}
            className="h-14 px-8 text-lg rounded-full"
          >
            {isGenerating ? <Loader2 className="animate-spin mr-2" /> : <Wand2 className="mr-2 w-5 h-5" />}
            Generate Checklist
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold font-display">Your Tasks</h3>
            <span className="text-sm text-muted-foreground">{completedCount} / {totalCount} Completed</span>
          </div>
          
          <div className="grid gap-3">
            {todos.map((todo) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                key={todo.id}
                onClick={() => toggleTodo(todo.id)}
                className={cn(
                  "group p-5 rounded-xl border flex items-center gap-4 cursor-pointer transition-all duration-200",
                  todo.completed 
                    ? "bg-primary/5 border-primary/20" 
                    : "bg-card hover:border-primary/50 hover:shadow-md"
                )}
              >
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                  todo.completed ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground group-hover:border-primary"
                )}>
                  {todo.completed && <CheckCircle2 className="w-4 h-4" />}
                </div>
                
                <div className="flex-1">
                  <p className={cn(
                    "font-medium transition-colors",
                    todo.completed ? "text-muted-foreground line-through" : "text-foreground"
                  )}>
                    {todo.task}
                  </p>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-1 block">
                    {todo.category}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
