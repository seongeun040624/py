import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Calendar, MapPin, Users, X } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface Reservation {
  id: number;
  hotelId: number;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  sourceName: string;
  status: string;
  createdAt: string;
  hotel: {
    id: number;
    name: string;
    mainImageUrl: string;
    address: string;
  };
}

export default function Reservations() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: reservations, isLoading } = useQuery<Reservation[]>({
    queryKey: ["/api/reservations"]
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("DELETE", `/api/reservations/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Reservation Cancelled",
        description: "Your reservation has been cancelled."
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations"] });
    }
  });

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => setLocation("/")} data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <h1 className="font-display text-xl font-semibold">My Reservations</h1>
          <div className="w-24" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        ) : !reservations || reservations.length === 0 ? (
          <Card className="p-12 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-display text-xl font-semibold mb-2">No Reservations Yet</h2>
            <p className="text-muted-foreground mb-6">
              Start exploring hotels and make your first reservation!
            </p>
            <Button onClick={() => setLocation("/")} data-testid="button-explore">
              Explore Hotels
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {reservations.map((reservation) => (
              <Card key={reservation.id} className={reservation.status === "cancelled" ? "opacity-60" : ""}>
                <CardContent className="p-0">
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-48 h-32 md:h-auto flex-shrink-0">
                      <img
                        src={reservation.hotel?.mainImageUrl}
                        alt={reservation.hotel?.name}
                        className="w-full h-full object-cover rounded-t-lg md:rounded-l-lg md:rounded-t-none"
                      />
                    </div>
                    <div className="flex-1 p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-display text-lg font-semibold">
                            {reservation.hotel?.name}
                          </h3>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            {reservation.hotel?.address}
                          </div>
                        </div>
                        <Badge
                          variant={reservation.status === "confirmed" ? "default" : "secondary"}
                        >
                          {reservation.status === "confirmed" ? "Confirmed" : "Cancelled"}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Check-in</p>
                          <p className="font-medium">{formatDate(reservation.checkIn)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Check-out</p>
                          <p className="font-medium">{formatDate(reservation.checkOut)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Guests</p>
                          <p className="font-medium flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {reservation.guests}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Total</p>
                          <p className="font-semibold text-primary">
                            {reservation.totalPrice.toLocaleString()} KRW
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-4 border-t">
                        <div className="text-sm text-muted-foreground">
                          Booked via <Badge variant="outline">{reservation.sourceName}</Badge>
                        </div>
                        {reservation.status === "confirmed" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => cancelMutation.mutate(reservation.id)}
                            disabled={cancelMutation.isPending}
                            data-testid={`button-cancel-${reservation.id}`}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
