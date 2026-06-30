"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CustomerAuthModal } from './CustomerAuthModal';

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type CustomerAuthContextType = {
  user: User | null;
  wishlist: string[]; // array of product IDs
  cart: { productId: string; quantity: number }[];
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  login: (user: User) => void;
  logout: () => void;
  refreshData: () => Promise<void>;
  addToWishlist: (productId: string) => Promise<boolean>;
  removeFromWishlist: (productId: string) => Promise<boolean>;
  addToCart: (productId: string, quantity?: number) => Promise<boolean>;
  removeFromCart: (productId: string) => Promise<boolean>;
};

const CustomerAuthContext = createContext<CustomerAuthContextType | undefined>(undefined);

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<{ productId: string; quantity: number }[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (res.ok && data.user && data.user.role === 'customer') {
        setUser(data.user);
        await refreshData();
      }
    } catch (error) {
      console.error('Session fetch error', error);
    }
  };

  useEffect(() => {
    fetchSession();
  }, []);

  const refreshData = async () => {
    try {
      const [wishRes, cartRes] = await Promise.all([
        fetch('/api/customer/wishlist'),
        fetch('/api/customer/cart')
      ]);
      
      if (wishRes.ok) {
        const wishData = await wishRes.json();
        setWishlist(wishData.items?.map((i: any) => i.id) || []);
      }
      
      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setCart(cartData.items?.map((i: any) => ({ productId: i.id, quantity: i.quantity })) || []);
      }
    } catch (e) {
      console.error('Failed to refresh data', e);
    }
  };

  const login = (userData: User) => {
    setUser(userData);
    setIsAuthModalOpen(false);
    refreshData();
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setWishlist([]);
    setCart([]);
  };

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  const addToWishlist = async (productId: string) => {
    if (!user) {
      openAuthModal();
      return false;
    }
    setWishlist(prev => [...prev, productId]);
    const res = await fetch('/api/customer/wishlist', {
      method: 'POST',
      body: JSON.stringify({ productId }),
      headers: { 'Content-Type': 'application/json' }
    });
    if (!res.ok) {
      await refreshData(); // rollback
      return false;
    }
    return true;
  };

  const removeFromWishlist = async (productId: string) => {
    if (!user) return false;
    setWishlist(prev => prev.filter(id => id !== productId));
    const res = await fetch(`/api/customer/wishlist?productId=${productId}`, { method: 'DELETE' });
    if (!res.ok) {
      await refreshData(); // rollback
      return false;
    }
    return true;
  };

  const addToCart = async (productId: string, quantity = 1) => {
    if (!user) {
      openAuthModal();
      return false;
    }
    
    // Optimistic UI
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId);
      if (existing) {
        return prev.map(item => item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { productId, quantity }];
    });

    const res = await fetch('/api/customer/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (!res.ok) {
      await refreshData();
      return false;
    }
    return true;
  };

  const removeFromCart = async (productId: string) => {
    if (!user) return false;
    setCart(prev => prev.filter(item => item.productId !== productId));
    const res = await fetch(`/api/customer/cart?productId=${productId}`, { method: 'DELETE' });
    if (!res.ok) {
      await refreshData();
      return false;
    }
    return true;
  };

  return (
    <CustomerAuthContext.Provider value={{
      user, wishlist, cart,
      isAuthModalOpen, openAuthModal, closeAuthModal,
      login, logout, refreshData,
      addToWishlist, removeFromWishlist,
      addToCart, removeFromCart
    }}>
      {children}
      <CustomerAuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} onLogin={login} />
    </CustomerAuthContext.Provider>
  );
}

export const useCustomerAuth = () => {
  const context = useContext(CustomerAuthContext);
  if (!context) {
    throw new Error('useCustomerAuth must be used within a CustomerAuthProvider');
  }
  return context;
};
