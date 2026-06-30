"use client";

import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";
import { useCustomerAuth } from "../auth/CustomerAuthProvider";
import { Heart } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { wishlist, addToWishlist, removeFromWishlist } = useCustomerAuth();
  
  const isWishlisted = wishlist.includes(product.id.toString());

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWishlisted) {
      await removeFromWishlist(product.id.toString());
    } else {
      await addToWishlist(product.id.toString());
    }
  };

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(product.price);

  return (
    <div className="group bg-white border border-border rounded-md overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col h-full">
      <div className="relative aspect-square w-full bg-muted overflow-hidden p-4 flex items-center justify-center">
        
        <div className="relative w-full h-full z-0">
          <Image
            src={product.image}
            alt={product.title}
            fill
            className="object-contain group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
        
        {/* Add to Wishlist Button */}
        <button 
          onClick={handleWishlistClick}
          className={`absolute top-2 right-2 md:top-3 md:right-3 z-20 w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm
            ${isWishlisted ? 'bg-primary text-white opacity-100' : 'bg-white text-foreground hover:text-primary hover:bg-muted opacity-100 md:opacity-0 md:group-hover:opacity-100'}
          `}
        >
          <Heart className="w-3 h-3 md:w-4 md:h-4" fill={isWishlisted ? "currentColor" : "none"} />
        </button>
      </div>
      
      <div className="p-3 md:p-5 flex flex-col flex-grow text-center border-t border-border/50">
        <h3 className="font-serif text-sm md:text-lg font-bold text-foreground mb-1 md:mb-3 line-clamp-2">
          {product.title}
        </h3>
        
        <div className="flex flex-col gap-0 md:gap-1 mb-2 md:mb-4 text-[10px] md:text-sm text-muted-foreground mt-auto">
          <p>{product.weight}</p>
          <p className="text-primary font-medium">{product.va}</p>
        </div>
        
        <div className="font-sans text-base md:text-xl font-bold text-foreground mb-3 md:mb-5">
          {formattedPrice}
        </div>
        
        <Link 
          href={`/product/${product.id}`}
          className="w-full py-2 md:py-3 bg-accent text-primary font-bold uppercase tracking-wider text-[10px] md:text-sm hover:bg-primary hover:text-white transition-colors duration-300 border border-transparent hover:border-accent"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
