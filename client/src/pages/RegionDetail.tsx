import { useParams } from "wouter";
import { useRegion } from "@/hooks/use-regions";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HotelCard } from "@/components/HotelCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Filter, ChevronDown } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function RegionDetail() {
  const { slug } = useParams();
  const { data: region, isLoading } = useRegion(slug || "");

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <Skeleton className="h-[400px] w-full" />
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <Skeleton className="h-[500px] hidden lg:block" />
            <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-[350px] w-full rounded-2xl" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!region) return <div className="p-10 text-center">Region not found</div>;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Hero Banner */}
      <div className="relative h-[400px] flex items-center justify-center">
        <img 
          src={region.imageUrl} 
          alt={region.name} 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px]" />
        <div className="relative z-10 text-center text-white px-4">
          <Badge className="mb-4 bg-white/20 text-white hover:bg-white/30 border-none backdrop-blur-md">Destinations</Badge>
          <h1 className="font-display font-bold text-5xl md:text-7xl mb-4 tracking-tight">{region.name}</h1>
          <p className="text-lg max-w-2xl mx-auto opacity-90">{region.description}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Filters Sidebar - Desktop */}
          <aside className="w-full lg:w-1/4 hidden lg:block space-y-8 sticky top-24 self-start h-fit">
            <div className="p-6 rounded-2xl border border-border bg-card shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-bold text-xl">Filters</h3>
                <span className="text-xs text-muted-foreground cursor-pointer hover:text-primary">Reset all</span>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-semibold mb-3 block">Price Range</label>
                  <Slider defaultValue={[200000]} max={1000000} step={10000} className="mb-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>₩0</span>
                    <span>₩1,000,000+</span>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <label className="text-sm font-semibold mb-3 block">Star Rating</label>
                  <div className="space-y-2">
                    {[5, 4, 3, 2].map((rating) => (
                      <div key={rating} className="flex items-center space-x-2">
                        <Checkbox id={`star-${rating}`} />
                        <Label htmlFor={`star-${rating}`} className="font-normal">{rating} Stars</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <label className="text-sm font-semibold mb-3 block">Amenities</label>
                  <div className="space-y-2">
                    {["Free WiFi", "Pool", "Spa", "Gym", "Breakfast"].map((item) => (
                      <div key={item} className="flex items-center space-x-2">
                        <Checkbox id={`amenity-${item}`} />
                        <Label htmlFor={`amenity-${item}`} className="font-normal">{item}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Mobile Filter Button */}
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Filter className="w-4 h-4 mr-2" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                {/* Same filter content as desktop would go here */}
                <div className="py-4">Filters coming soon to mobile</div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Hotel Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{region.hotels.length}</span> properties
              </p>
              <Button variant="ghost" size="sm" className="hidden sm:flex">
                Sort by: Recommended <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {region.hotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))}
            </div>

            {region.hotels.length === 0 && (
              <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border">
                <h3 className="text-lg font-semibold text-muted-foreground">No hotels found in this region.</h3>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
