import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Calendar, Users, CreditCard, Star, MapPin, Check } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface HotelPrice {
  id: number;
  sourceName: string;
  price: number;
  currency: string;
}

interface Hotel {
  id: number;
  name: string;
  mainImageUrl: string;
  address: string;
  rating: string;
  stars: number;
  prices: HotelPrice[];
  region?: { name: string };
}

export default function Reservation() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const params = new URLSearchParams(window.location.search);
  const hotelId = params.get("hotelId");
  const sourcePrice = params.get("price");
  const sourceName = params.get("source");

  const [formData, setFormData] = useState({
    guestName: "",
    guestEmail: "",
    checkIn: "",
    checkOut: "",
    guests: 1
  });

  const { data: hotel, isLoading } = useQuery<Hotel>({
    queryKey: ["/api/hotels", hotelId],
    enabled: !!hotelId
  });

  const reservationMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/reservations", data);
    },
    onSuccess: () => {
      toast({
        title: "Reservation Confirmed",
        description: "Your reservation has been successfully created."
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations"] });
      setLocation("/reservations");
    },
    onError: () => {
      toast({
        title: "Reservation Failed",
        description: "Please try again later.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotel || !sourcePrice) return;

    const nights = calculateNights();
    const totalPrice = parseInt(sourcePrice) * nights;

    reservationMutation.mutate({
      hotelId: parseInt(hotelId!),
      guestName: formData.guestName,
      guestEmail: formData.guestEmail,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut,
      guests: formData.guests,
      totalPrice,
      sourceName
    });
  };

  const calculateNights = () => {
    if (!formData.checkIn || !formData.checkOut) return 1;
    const start = new Date(formData.checkIn);
    const end = new Date(formData.checkOut);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const nights = calculateNights();
  const totalPrice = sourcePrice ? parseInt(sourcePrice) * nights : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-6">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Hotel not found</p>
          <Button onClick={() => setLocation("/")}>Go Back Home</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => setLocation(`/hotel/${hotelId}`)}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Hotel
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <h1 className="font-display text-3xl font-bold mb-6">Complete Your Reservation</h1>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Hotel Details</CardTitle>
            </CardHeader>
            <CardContent>
              <img
                src={hotel.mainImageUrl}
                alt={hotel.name}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
              <h2 className="font-display text-xl font-semibold mb-2">{hotel.name}</h2>
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{hotel.address}</span>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {Array.from({ length: hotel.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <Badge variant="secondary">{hotel.rating}</Badge>
              </div>

              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-muted-foreground">Booking via</span>
                  <Badge>{sourceName}</Badge>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-muted-foreground">Price per night</span>
                  <span className="font-semibold">
                    {parseInt(sourcePrice || "0").toLocaleString()} KRW
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-muted-foreground">Nights</span>
                  <span className="font-semibold">{nights}</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold border-t pt-2 mt-2">
                  <span>Total</span>
                  <span className="text-primary">{totalPrice.toLocaleString()} KRW</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Guest Information</CardTitle>
              <CardDescription>Please fill in your details to complete the reservation</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="guestName">Full Name</Label>
                  <Input
                    id="guestName"
                    placeholder="Enter your full name"
                    value={formData.guestName}
                    onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                    required
                    data-testid="input-guest-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="guestEmail">Email Address</Label>
                  <Input
                    id="guestEmail"
                    type="email"
                    placeholder="your@email.com"
                    value={formData.guestEmail}
                    onChange={(e) => setFormData({ ...formData, guestEmail: e.target.value })}
                    required
                    data-testid="input-guest-email"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="checkIn">Check-in Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="checkIn"
                        type="date"
                        className="pl-10"
                        value={formData.checkIn}
                        onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                        required
                        data-testid="input-check-in"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="checkOut">Check-out Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="checkOut"
                        type="date"
                        className="pl-10"
                        value={formData.checkOut}
                        onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                        required
                        data-testid="input-check-out"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="guests">Number of Guests</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="guests"
                      type="number"
                      min="1"
                      max="10"
                      className="pl-10"
                      value={formData.guests}
                      onChange={(e) => setFormData({ ...formData, guests: parseInt(e.target.value) })}
                      required
                      data-testid="input-guests"
                    />
                  </div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <CreditCard className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Virtual Reservation</p>
                      <p className="text-xs text-muted-foreground">
                        This is a demo reservation. No actual payment will be processed.
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={reservationMutation.isPending}
                  data-testid="button-confirm-reservation"
                >
                  {reservationMutation.isPending ? (
                    "Processing..."
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Confirm Reservation
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
