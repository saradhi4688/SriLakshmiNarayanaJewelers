"use client";

import { useCustomerAuth } from "../auth/CustomerAuthProvider";
import { Heart } from "lucide-react";

export function ProductActions({ productId }: { productId: string }) {
  const { wishlist, addToWishlist, removeFromWishlist, cart, addToCart } = useCustomerAuth();
  
  const isWishlisted = wishlist.includes(productId.toString());
  const cartItem = cart.find(c => c.productId === productId.toString());
  const quantityInCart = cartItem?.quantity || 0;

  const handleWishlistClick = async () => {
    if (isWishlisted) {
      await removeFromWishlist(productId.toString());
    } else {
      await addToWishlist(productId.toString());
    }
  };

  const handleCartClick = async () => {
    await addToCart(productId.toString(), 1);
  };

  return (
    <div className="flex gap-4">
      <button 
        onClick={handleCartClick}
        className="flex-1 py-4 bg-accent text-primary font-bold uppercase tracking-wider rounded-sm hover:bg-primary hover:text-white transition-colors duration-300 relative"
      >
        {quantityInCart > 0 ? `Add More (In Cart: ${quantityInCart})` : 'Add to Cart'}
      </button>
      <button 
        onClick={handleWishlistClick}
        className={`px-6 py-4 border rounded-sm transition-colors duration-300 font-bold flex items-center justify-center
          ${isWishlisted ? 'border-primary text-primary bg-primary/5' : 'border-border text-foreground hover:border-primary hover:text-primary'}
        `}
      >
        <Heart className="w-5 h-5" fill={isWishlisted ? "currentColor" : "none"} />
      </button>
    </div>
  );
}
