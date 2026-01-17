import React, { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme";
import { AiChatPanel } from "@/components/ai-chat-panel";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import ThreadDetail from "@/pages/thread-detail";
import Resources from "@/pages/resources";
import MyThreads from "@/pages/my-threads";
import Login from "@/pages/login";
import Register from "@/pages/register";
import ResetPassword from "@/pages/reset-password";
import Account from "@/pages/account";

import { ProtectedRoute } from "@/components/protected-route";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Home} />
      <ProtectedRoute path="/thread/:id" component={ThreadDetail} />
      <ProtectedRoute path="/resources" component={Resources} />
      <ProtectedRoute path="/my-threads" component={MyThreads} />
      <ProtectedRoute path="/account" component={Account} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route component={NotFound} />
    </Switch>
  );
}


import { Navbar } from "@/components/navbar";

function AppContent() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setIsChatOpen((prev) => !prev);
    window.addEventListener("toggle-ai-chat", handleToggle);
    return () => window.removeEventListener("toggle-ai-chat", handleToggle);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-screen-2xl mx-auto">
        <Router />
      </main>
      <AiChatPanel isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}

import { LanguageProvider } from "@/lib/language";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <AppContent />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
