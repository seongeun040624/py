import { Link, useLocation } from "wouter";
import { Building2, Search, BarChart3, Settings, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [location] = useLocation();

  const isActive = (path: string) => location === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary/10 p-2 rounded-lg group-hover:bg-primary/20 transition-colors">
            <Building2 className="w-6 h-6 text-primary" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-foreground">
            HotelScout
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/') ? 'text-primary' : 'text-muted-foreground'}`}>
            Home
          </Link>
          <Link href="/compare" className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/compare') ? 'text-primary' : 'text-muted-foreground'}`}>
            Compare
          </Link>
          <Link href="/reservations" className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/reservations') ? 'text-primary' : 'text-muted-foreground'}`}>
            My Reservations
          </Link>
          <Link href="/scraper" className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/scraper') ? 'text-primary' : 'text-muted-foreground'}`}>
            Admin
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/scraper">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
              <Settings className="w-5 h-5" />
            </Button>
          </Link>
          <Button className="hidden sm:flex bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 rounded-full px-6">
            Sign In
          </Button>
        </div>
      </div>
    </nav>
  );
}
