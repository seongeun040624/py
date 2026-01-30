import { useScraperStatus, useTriggerScraper } from "@/hooks/use-scraper";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, Activity, Clock, Database } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function ScraperDashboard() {
  const { data: status, isLoading } = useScraperStatus();
  const { mutate: triggerScraper, isPending } = useTriggerScraper();
  const { toast } = useToast();

  const handleRun = () => {
    triggerScraper(undefined, {
      onSuccess: () => {
        toast({
          title: "Scraper Started",
          description: "The scraping process has been initiated.",
        });
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to start the scraper.",
        });
      }
    });
  };

  if (isLoading) return <div className="p-10">Loading dashboard...</div>;

  return (
    <div className="min-h-screen bg-muted/10">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-bold text-3xl mb-2">System Status</h1>
            <p className="text-muted-foreground">Manage data collection and monitor system health.</p>
          </div>
          <Button 
            size="lg" 
            className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
            onClick={handleRun}
            disabled={isPending || status?.status === "running"}
          >
            {isPending || status?.status === "running" ? (
              <>Running...</>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" /> Run Scraper Now
              </>
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                 <div className={`text-2xl font-bold capitalize ${status?.status === 'running' ? 'text-primary' : ''}`}>
                    {status?.status || 'Unknown'}
                 </div>
                 {status?.status === 'running' && (
                   <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                    </span>
                 )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Current system state</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Items Scraped</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{status?.itemsScraped || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Total items processed in last run</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Last Run</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {status?.lastRun ? format(new Date(status.lastRun), 'MMM d, HH:mm') : 'Never'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Timestamp of last completion</p>
            </CardContent>
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Activity Log</h3>
          <div className="space-y-4">
             {/* Mock logs */}
             <div className="flex items-center gap-4 text-sm p-3 bg-white border border-border rounded-lg">
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Success</Badge>
                <span className="text-muted-foreground">{new Date().toLocaleTimeString()}</span>
                <span>System health check completed. All services operational.</span>
             </div>
             {status?.lastRun && (
                <div className="flex items-center gap-4 text-sm p-3 bg-white border border-border rounded-lg">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Info</Badge>
                  <span className="text-muted-foreground">{format(new Date(status.lastRun), 'HH:mm:ss')}</span>
                  <span>Scraping job finished successfully. {status.itemsScraped} items updated.</span>
                </div>
             )}
          </div>
        </Card>
      </main>
    </div>
  );
}
