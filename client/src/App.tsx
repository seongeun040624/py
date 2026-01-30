import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Pages
import Home from "@/pages/Home";
import RegionDetail from "@/pages/RegionDetail";
import HotelDetail from "@/pages/HotelDetail";
import Compare from "@/pages/Compare";
import ScraperDashboard from "@/pages/ScraperDashboard";
import Reservation from "@/pages/Reservation";
import Reservations from "@/pages/Reservations";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/region/:slug" component={RegionDetail} />
      <Route path="/hotel/:id" component={HotelDetail} />
      <Route path="/compare" component={Compare} />
      <Route path="/scraper" component={ScraperDashboard} />
      <Route path="/reservation" component={Reservation} />
      <Route path="/reservations" component={Reservations} />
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
