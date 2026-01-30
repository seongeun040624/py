import { Link } from "wouter";
import { Star, MapPin, ArrowRight } from "lucide-react";
import type { Hotel, PriceSource } from "@shared/schema";
import { Badge } from "@/components/ui/badge";

interface HotelCardProps {
  hotel: Hotel & { prices?: PriceSource[] };
}

export function HotelCard({ hotel }: HotelCardProps) {
  const lowestPrice = hotel.prices && hotel.prices.length > 0
    ? Math.min(...hotel.prices.map(p => p.price))
    : null;

  return (
    <Link href={`/hotel/${hotel.id}`} className="group block h-full">
      <div className="relative h-full bg-card rounded-2xl overflow-hidden border border-border/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        
        {/* Image Container */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 opacity-60 group-hover:opacity-40 transition-opacity" />
          <img 
            src={hotel.mainImageUrl} 
            alt={hotel.name}
            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
          />
          
          <div className="absolute top-4 right-4 z-20">
            <Badge className="bg-white/90 text-foreground backdrop-blur-sm shadow-sm font-semibold hover:bg-white">
              <Star className="w-3 h-3 text-accent fill-accent mr-1" />
              {hotel.rating}
            </Badge>
          </div>

          <div className="absolute bottom-4 left-4 right-4 z-20 text-white">
            <div className="flex items-center text-xs opacity-90 mb-1">
              <MapPin className="w-3 h-3 mr-1" />
              <span className="truncate">{hotel.address}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-3">
          <h3 className="font-display font-bold text-lg leading-tight text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {hotel.name}
          </h3>
          
          <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
            {hotel.description}
          </p>

          <div className="mt-auto pt-4 flex items-center justify-between border-t border-border/50">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Starts from</span>
              <span className="text-lg font-bold text-primary">
                {lowestPrice ? `₩${lowestPrice.toLocaleString()}` : 'Check dates'}
              </span>
            </div>
            
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
