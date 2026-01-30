import { useState } from "react";
import { Link } from "wouter";
import { useRegions } from "@/hooks/use-regions";
import { useHotels } from "@/hooks/use-hotels";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HotelCard } from "@/components/HotelCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, ArrowRight, Star } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: regions, isLoading: loadingRegions } = useRegions();
  const { data: hotels, isLoading: loadingHotels } = useHotels();
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          {/* Unsplash: Luxury hotel pool with ocean view */}
          <img 
            src="https://images.unsplash.com/photo-1571896349842-68cfd809d03d?q=80&w=2070&auto=format&fit=crop" 
            alt="Luxury Hotel" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center">
          <h1 className="font-display font-bold text-4xl md:text-6xl text-white mb-6 tracking-tight text-shadow-lg">
            Find Your Next <br/>
            <span className="text-primary-foreground italic font-normal">Unforgettable Stay</span>
          </h1>
          <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto font-light">
            Compare prices from top booking sites and find exclusive deals on luxury hotels worldwide.
          </p>

          {/* Search Bar */}
          <div className="max-w-3xl mx-auto bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-2xl">
            <div className="bg-white rounded-xl flex flex-col md:flex-row items-center p-2 gap-2">
              <div className="flex-1 flex items-center w-full px-4 h-12">
                <Search className="w-5 h-5 text-muted-foreground mr-3" />
                <Input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where do you want to go?" 
                  className="border-0 focus-visible:ring-0 px-0 h-full text-base placeholder:text-muted-foreground/70"
                />
              </div>
              <div className="hidden md:block w-px h-8 bg-border" />
              <Button 
                className="w-full md:w-auto h-12 px-8 rounded-lg bg-primary hover:bg-primary/90 text-white font-semibold text-base shadow-lg shadow-primary/20"
                onClick={() => window.location.href = `/api/hotels?search=${searchQuery}`}
              >
                Search
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Regions */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="font-display font-bold text-3xl text-foreground mb-2">Popular Destinations</h2>
              <p className="text-muted-foreground">Explore our most booked locations this season.</p>
            </div>
            <Button variant="ghost" className="hidden sm:flex text-primary hover:text-primary/80 group">
              View all locations <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {loadingRegions ? (
              Array(3).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-[300px] rounded-2xl w-full" />
              ))
            ) : regions?.map((region) => (
              <Link key={region.id} href={`/region/${region.slug}`} className="group relative h-[300px] rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-all duration-300">
                <img 
                  src={region.imageUrl} 
                  alt={region.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 text-white">
                  <h3 className="font-display font-bold text-2xl mb-1">{region.name}</h3>
                  <p className="text-sm text-white/80 line-clamp-1">{region.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Top Rated Hotels */}
      <section className="py-20 bg-secondary/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-5 h-5 text-accent fill-accent" />
            <span className="text-accent font-semibold uppercase tracking-wider text-sm">Hand-picked</span>
          </div>
          <h2 className="font-display font-bold text-3xl text-foreground mb-10">Top Rated Stays</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loadingHotels ? (
              Array(4).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-[400px] rounded-2xl w-full" />
              ))
            ) : hotels?.slice(0, 4).map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
           {/* Unsplash: Abstract architecture or interior detail */}
          <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2070&auto=format&fit=crop" alt="Background" className="w-full h-full object-cover opacity-10" />
        </div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="font-display font-bold text-4xl mb-6">Ready to plan your escape?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Sign up for our newsletter to receive exclusive offers and travel inspiration directly to your inbox.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
            <Input placeholder="Enter your email address" className="h-12 bg-white" />
            <Button className="h-12 px-8 bg-primary text-white hover:bg-primary/90 font-semibold shadow-lg shadow-primary/20">
              Subscribe
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
