"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, User, ShoppingCart, Menu, X } from "lucide-react";
import { useCustomerAuth } from "../auth/CustomerAuthProvider";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, wishlist, cart, openAuthModal, logout } = useCustomerAuth();

  const navLinks = [
    { label: "Haarams", href: "/category/haarams" },
    { label: "Earrings", href: "/category/earrings" },
    { label: "Bangles", href: "/category/bangles" },
    { label: "Kadas", href: "/category/kadas" },
    { label: "Lockets", href: "/category/lockets" },
    { label: "Jhumkas", href: "/category/jhumkas" },
    { label: "Mens Chains", href: "/category/mens-chains" },
  ];

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-foreground p-2 -ml-2"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Logo */}
          <div className="flex-shrink-0 flex items-center justify-center flex-1 lg:flex-none lg:justify-start">
            <Link href="/" className="flex items-center gap-2 lg:items-start group lg:mr-4">
              <img 
                src="/assets/logo-circle.png" 
                alt="SLN Jewels Logo" 
                className="h-10 md:h-12 w-auto object-contain rounded-full border border-primary/20"
              />
              <div className="flex flex-col justify-center">
                <span className="font-serif text-lg md:text-xl font-bold text-primary tracking-wide whitespace-nowrap">
                  SRI LAKSHMI NARAYANA <span className="text-accent">JEWELS</span>
                </span>
                <span className="text-[0.6rem] tracking-[0.3em] text-foreground uppercase mt-1">
                  Heritage of Trust
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link 
                key={link.label} 
                href={link.href}
                className="text-foreground font-medium uppercase text-sm tracking-wide hover:text-accent transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Icons */}
          <div className="flex items-center space-x-4 lg:space-x-6 text-foreground">
            <button 
              className="hover:text-accent transition-colors hidden sm:block relative"
              onClick={() => user ? null : openAuthModal()}
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>
            {user ? (
              <button 
                onClick={logout} 
                className="hover:text-accent transition-colors hidden sm:block text-sm font-semibold"
                title={`Logged in as ${user.name}. Click to logout.`}
              >
                Logout
              </button>
            ) : (
              <button onClick={openAuthModal} className="hover:text-accent transition-colors hidden sm:block">
                <User className="h-5 w-5" />
              </button>
            )}
            <button className="hover:text-accent transition-colors relative" onClick={() => user ? null : openAuthModal()}>
              <ShoppingCart className="h-5 w-5" />
              {cart.reduce((a, b) => a + b.quantity, 0) > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-t border-border">
          <div className="px-4 pt-2 pb-6 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="block px-3 py-3 text-base font-medium text-foreground hover:bg-muted hover:text-accent rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            
            <div className="flex space-x-6 px-3 pt-4 border-t border-border mt-4">
              <button className="flex items-center gap-2 text-foreground hover:text-accent">
                <Heart className="h-5 w-5" />
                <span>Wishlist</span>
              </button>
              <Link href="/login" className="flex items-center gap-2 text-foreground hover:text-accent" onClick={() => setIsMenuOpen(false)}>
                <User className="h-5 w-5" />
                <span>Admin Login</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
