import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Game from "@/pages/game";
import Draw from "@/pages/draw";
import DrawingsViewer from "@/pages/drawings-viewer";
import Docs from "@/pages/docs";
import AIGame from "@/pages/ai-game";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Game} />
      <Route path="/ai" component={AIGame} />
      <Route path="/docs" component={Docs} />
      <Route path="/api/testing/alpha/features/override/draw" component={Draw} />
      <Route path="/admin/doodle-docs-9x7k2m" component={DrawingsViewer} />
      <Route component={NotFound} />
    </Switch>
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
