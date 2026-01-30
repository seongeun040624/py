import { useParams, Link } from "wouter";
import { useHotel } from "@/hooks/use-hotels";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Star, MapPin, Share2, Heart, Check, ExternalLink } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function HotelDetail() {
  const { id } = useParams();
  const { data: hotel, isLoading } = useHotel(Number(id));

  if (isLoading) return <div className="p-10 text-center">Loading hotel details...</div>;
  if (!hotel) return <div className="p-10 text-center">Hotel not found</div>;

  const lowestPrice = hotel.prices && hotel.prices.length > 0
    ? Math.min(...hotel.prices.map(p => p.price))
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* Gallery Section */}
        <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
          <div className="absolute inset-0 grid grid-cols-4 grid-rows-2 gap-2 p-2">
            <div className="col-span-2 row-span-2 rounded-xl overflow-hidden relative group cursor-pointer">
              <img src={hotel.mainImageUrl} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="Main" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            </div>
            {hotel.images && hotel.images.slice(0, 4).map((img, i) => (
              <div key={i} className="hidden md:block rounded-xl overflow-hidden relative group cursor-pointer">
                <img src={img} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt={`Gallery ${i}`} />
              </div>
            ))}
          </div>
          
          <div className="absolute bottom-6 right-6">
             <Button variant="secondary" className="backdrop-blur-md bg-white/80 hover:bg-white">
               View All Photos
             </Button>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 relative -mt-20 z-10">
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Main Content */}
            <div className="flex-1">
              <Card className="p-8 rounded-2xl shadow-xl border-border/50 bg-card mb-8">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5">
                        {hotel.stars} Star Hotel
                      </Badge>
                      <span className="flex items-center text-sm font-semibold text-accent">
                        <Star className="w-4 h-4 fill-current mr-1" />
                        {hotel.rating} Excellent
                      </span>
                    </div>
                    <h1 className="font-display font-bold text-3xl md:text-4xl text-foreground mb-2">{hotel.name}</h1>
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="w-4 h-4 mr-1" />
                      {hotel.address}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="rounded-full">
                      <Share2 className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" className="rounded-full">
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="prose max-w-none text-muted-foreground mb-8">
                  <h3 className="text-foreground font-display font-bold text-xl mb-4">About this stay</h3>
                  <p className="leading-relaxed">{hotel.description}</p>
                </div>

                <div className="mb-8">
                  <h3 className="text-foreground font-display font-bold text-xl mb-4">Popular Amenities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {hotel.amenities?.map((amenity, i) => (
                      <div key={i} className="flex items-center text-sm text-foreground/80">
                        <Check className="w-4 h-4 mr-2 text-primary" />
                        {amenity}
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Price Comparison List */}
              <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-border bg-muted/20">
                  <h3 className="font-display font-bold text-xl">Compare Prices</h3>
                </div>
                <div className="divide-y divide-border">
                  {hotel.prices?.sort((a, b) => a.price - b.price).map((priceSource) => (
                    <div key={priceSource.id} className="p-4 sm:p-6 flex items-center justify-between hover:bg-muted/10 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center font-bold text-xs text-muted-foreground uppercase">
                           {/* Placeholder for logo */}
                           {priceSource.sourceName.substring(0, 2)}
                        </div>
                        <div>
                          <p className="font-bold text-foreground">{priceSource.sourceName}</p>
                          <p className="text-xs text-muted-foreground">Free cancellation options</p>
                        </div>
                      </div>
                      <div className="text-right flex flex-col gap-2">
                        <p className="font-bold text-xl text-primary mb-1">₩{priceSource.price.toLocaleString()}</p>
                        <Link href={`/reservation?hotelId=${hotel.id}&price=${priceSource.price}&source=${encodeURIComponent(priceSource.sourceName)}`}>
                          <Button size="sm" className="h-8 text-xs w-full" data-testid={`button-book-${priceSource.id}`}>
                            Book Now
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                  {(!hotel.prices || hotel.prices.length === 0) && (
                    <div className="p-8 text-center text-muted-foreground">No price data available.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Sticky Sidebar */}
            <div className="lg:w-[350px]">
              <div className="sticky top-24">
                <Card className="p-6 border-border shadow-lg">
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground mb-1">Lowest price found</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-primary">
                        {lowestPrice ? `₩${lowestPrice.toLocaleString()}` : 'N/A'}
                      </span>
                      <span className="text-sm text-muted-foreground">/ night</span>
                    </div>
                  </div>
                  
                  <div className="space-y-4 mb-6">
                    {lowestPrice && hotel.prices && (
                      <Link href={`/reservation?hotelId=${hotel.id}&price=${lowestPrice}&source=${encodeURIComponent(hotel.prices.find(p => p.price === lowestPrice)?.sourceName || 'Direct')}`}>
                        <Button className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90" data-testid="button-reserve-now">
                          Reserve Now
                        </Button>
                      </Link>
                    )}
                    <Link href={`/compare?ids=${hotel.id}`}>
                      <Button variant="outline" className="w-full" data-testid="button-compare">
                        Compare with others
                      </Button>
                    </Link>
                  </div>

                  <div className="text-xs text-center text-muted-foreground">
                    Prices may vary based on dates and availability.
                  </div>
                </Card>
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
