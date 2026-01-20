import { Link } from "react-router-dom";
import { ShoppingBag, User, Menu, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
const Navbar = () => {
  const {
    itemCount
  } = useCart();
  const {
    isAuthenticated,
    user,
    logout
  } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  return <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="font-display text-2xl font-semibold text-foreground">Eleve</Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Shop
            </Link>
            <Link to="/cart" className="relative flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>}
            </Link>
            {isAuthenticated ? <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">
                  Hi, {user?.name}
                </span>
                <button onClick={logout} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Logout
                </button>
              </div> : <Link to="/login" className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <User className="w-5 h-5" />
                Login
              </Link>}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-4">
              <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>
                Shop
              </Link>
              <Link to="/cart" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>
                <ShoppingBag className="w-5 h-5" />
                Cart ({itemCount})
              </Link>
              {isAuthenticated ? <>
                  <span className="text-sm text-muted-foreground">
                    Hi, {user?.name}
                  </span>
                  <button onClick={() => {
              logout();
              setMobileMenuOpen(false);
            }} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors text-left">
                    Logout
                  </button>
                </> : <Link to="/login" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>
                  <User className="w-5 h-5" />
                  Login
                </Link>}
            </div>
          </div>}
      </div>
    </nav>;
};
export default Navbar;