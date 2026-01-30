import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { GraduationCap, LayoutDashboard, UserCheck, BookOpen, CheckSquare, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navigation() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, stage: 2 },
    { label: "Counsellor", href: "/counsellor", icon: UserCheck, stage: 2 },
    { label: "Universities", href: "/universities", icon: BookOpen, stage: 4 },
    { label: "Application", href: "/application", icon: CheckSquare, stage: 5 },
  ];

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href={user.currentStage > 1 ? "/dashboard" : "/"} className="flex items-center gap-2 font-display font-bold text-xl text-primary">
              <GraduationCap className="h-8 w-8" />
              <span>AI Counsellor</span>
            </Link>

            <div className="hidden md:flex ml-10 items-center space-x-1">
              {navItems.map((item) => {
                const isLocked = user.currentStage < item.stage;
                const isActive = location === item.href;
                
                if (isLocked) return null;

                return (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2",
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-sm text-muted-foreground">
              Hello, <span className="font-semibold text-foreground">{user.username}</span>
            </span>
            <button
              onClick={() => logout()}
              className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
