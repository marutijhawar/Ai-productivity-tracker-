import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import Settings from "./pages/Settings";
import TaskWorkspace from "./pages/TaskWorkspace";
import CalendarView from "./pages/CalendarView";
import NotFound from "./pages/NotFound";
import { initializeNotificationScheduler } from "./services/notificationService";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Initialize notification scheduler
    const cleanup = initializeNotificationScheduler();

    // Cleanup on unmount
    return cleanup;
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/calendar" element={<CalendarView />} />
            <Route path="/task/:taskId" element={<TaskWorkspace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
