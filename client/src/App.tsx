import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/lib/theme";
import { ThemeToggle } from "@/components/theme-toggle";
import { AiChatPanel } from "@/components/ai-chat-panel";
import { EmergencyButton } from "@/components/emergency-button";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import ThreadDetail from "@/pages/thread-detail";
import Resources from "@/pages/resources";
import MyThreads from "@/pages/my-threads";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/thread/:id" component={ThreadDetail} />
      <Route path="/resources" component={Resources} />
      <Route path="/my-threads" component={MyThreads} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setIsChatOpen((prev) => !prev);
    window.addEventListener("toggle-ai-chat", handleToggle);
    return () => window.removeEventListener("toggle-ai-chat", handleToggle);
  }, []);

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-4 p-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
            <div className="flex items-center gap-3">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <span className="text-sm text-muted-foreground hidden sm:inline">
                Your Safe Space
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 hidden sm:flex"
                onClick={() => setIsChatOpen(true)}
                data-testid="button-open-chat"
              >
                <MessageCircle className="h-4 w-4" />
                AI Companion
              </Button>
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 overflow-auto">
            <Router />
          </main>
        </div>
      </div>
      
      <AiChatPanel isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      <EmergencyButton />
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <AppContent />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
