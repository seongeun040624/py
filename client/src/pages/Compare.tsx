import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useHotelComparison, useHotels } from "@/hooks/use-hotels";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, X, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function Compare() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialIds = searchParams.get("ids")?.split(",").map(Number) || [];
  
  const [selectedIds, setSelectedIds] = useState<number[]>(initialIds);
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: hotels, isLoading } = useHotelComparison(selectedIds);
  const { data: searchResults } = useHotels({ search: searchQuery });

  // Amenities to compare
  const commonAmenities = ["Free WiFi", "Pool", "Spa", "Gym", "Breakfast", "Parking"];

  const addToComparison = (id: number) => {
    if (selectedIds.length < 3 && !selectedIds.includes(id)) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const removeFromComparison = (id: number) => {
    setSelectedIds(selectedIds.filter(hid => hid !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="font-display font-bold text-4xl mb-4">Compare Hotels</h1>
          <p className="text-muted-foreground">Compare features, prices, and amenities side by side.</p>
        </div>

        {selectedIds.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl bg-muted/10">
            <h3 className="text-xl font-bold text-muted-foreground mb-4">No hotels selected</h3>
            <p className="mb-6">Select hotels to start comparing.</p>
            
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-primary text-white">Select Hotels</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Hotel to Compare</DialogTitle>
                </DialogHeader>
                <Input 
                  placeholder="Search hotels..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="mb-4"
                />
                <div className="max-h-[300px] overflow-y-auto space-y-2">
                  {searchResults?.map(h => (
                    <div key={h.id} className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer" onClick={() => addToComparison(h.id)}>
                      <div className="flex items-center gap-2">
                        <img src={h.mainImageUrl} className="w-10 h-10 rounded object-cover" />
                        <span className="font-medium">{h.name}</span>
                      </div>
                      <Plus className="w-4 h-4 text-primary" />
                    </div>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          <div className="overflow-x-auto pb-8">
             <div className="min-w-[800px] grid grid-cols-4 gap-4">
                
                {/* Labels Column */}
                <div className="col-span-1 pt-[280px] space-y-6">
                  <div className="h-12 flex items-center font-bold text-muted-foreground border-b border-border">Rating</div>
                  <div className="h-12 flex items-center font-bold text-muted-foreground border-b border-border">Starting Price</div>
                  <div className="h-12 flex items-center font-bold text-muted-foreground border-b border-border">Location</div>
                  {commonAmenities.map(amenity => (
                     <div key={amenity} className="h-12 flex items-center font-bold text-muted-foreground border-b border-border">{amenity}</div>
                  ))}
                </div>

                {/* Hotel Columns */}
                {hotels?.map(hotel => {
                   const lowestPrice = hotel.prices?.length ? Math.min(...hotel.prices.map(p => p.price)) : 0;
                   return (
                    <div key={hotel.id} className="col-span-1 flex flex-col space-y-6 relative">
                       <Button 
                         variant="ghost" 
                         size="icon" 
                         className="absolute -top-2 -right-2 z-10 bg-background shadow-md rounded-full hover:bg-destructive hover:text-white"
                         onClick={() => removeFromComparison(hotel.id)}
                       >
                         <X className="w-4 h-4" />
                       </Button>
                       
                       {/* Header Card */}
                       <Card className="h-[260px] p-4 flex flex-col border-border shadow-md">
                          <img src={hotel.mainImageUrl} className="w-full h-32 object-cover rounded-lg mb-4" />
                          <h3 className="font-bold font-display text-lg leading-tight mb-2">{hotel.name}</h3>
                          <Button className="mt-auto w-full" size="sm">Book Now</Button>
                       </Card>

                       {/* Data Rows */}
                       <div className="h-12 flex items-center justify-center border-b border-border text-accent font-bold">
                         {hotel.rating} / 5.0
                       </div>
                       <div className="h-12 flex items-center justify-center border-b border-border text-primary font-bold text-lg">
                         {lowestPrice ? `₩${lowestPrice.toLocaleString()}` : '-'}
                       </div>
                       <div className="h-12 flex items-center justify-center border-b border-border text-sm text-center px-2">
                         <span className="truncate">{hotel.address}</span>
                       </div>
                       
                       {/* Amenities Rows */}
                       {commonAmenities.map(amenity => (
                         <div key={amenity} className="h-12 flex items-center justify-center border-b border-border">
                           {hotel.amenities?.includes(amenity) ? (
                             <Check className="w-5 h-5 text-green-500" />
                           ) : (
                             <span className="text-muted-foreground/30">-</span>
                           )}
                         </div>
                       ))}
                    </div>
                   );
                })}

                {/* Add Button Column */}
                {selectedIds.length < 3 && (
                   <div className="col-span-1 pt-[100px] flex justify-center">
                     <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" className="h-32 w-32 rounded-full border-dashed border-2 flex flex-col gap-2">
                            <Plus className="w-8 h-8" />
                            <span>Add Hotel</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Hotel to Compare</DialogTitle>
                          </DialogHeader>
                          <Input 
                            placeholder="Search hotels..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="mb-4"
                          />
                          <div className="max-h-[300px] overflow-y-auto space-y-2">
                            {searchResults?.map(h => (
                              <div key={h.id} className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer" onClick={() => addToComparison(h.id)}>
                                <div className="flex items-center gap-2">
                                  <img src={h.mainImageUrl} className="w-10 h-10 rounded object-cover" />
                                  <span className="font-medium">{h.name}</span>
                                </div>
                                <Plus className="w-4 h-4 text-primary" />
                              </div>
                            ))}
                          </div>
                        </DialogContent>
                      </Dialog>
                   </div>
                )}
             </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
