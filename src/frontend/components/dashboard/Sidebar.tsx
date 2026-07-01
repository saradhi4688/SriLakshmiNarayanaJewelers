"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, FolderTree, Users, Activity, LogOut, Menu, X } from "lucide-react";

interface SidebarProps {
  user: { id: string; username: string; role: string; full_name?: string };
}

export function Sidebar({ user }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const navItems = [
    { name: "Analytics Hub", href: "/dashboard", icon: LayoutDashboard, roles: ["admin", "employee"] },
    { name: "Inventory", href: "/dashboard/products", icon: Package, roles: ["admin", "employee"] },
    { name: "Categories", href: "/dashboard/categories", icon: FolderTree, roles: ["admin", "employee"] },
    { name: "Employee Controls", href: "/dashboard/employees", icon: Users, roles: ["admin"] },
    { name: "Live Audit Stream", href: "/dashboard/audit", icon: Activity, roles: ["admin"] },
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-secondary text-secondary-foreground border-b border-white/10 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsOpen(true)} className="p-1 hover:text-accent">
            <Menu className="h-6 w-6" />
          </button>
          <img 
            src="/assets/logo-circle.png" 
            alt="SLN Jewels Logo" 
            className="h-8 w-auto object-contain rounded-full"
          />
        </div>
        <button onClick={handleLogout} className="text-red-400 hover:text-red-300 p-1 flex items-center gap-2 text-sm font-medium">
          <LogOut className="h-5 w-5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40" 
          onClick={() => setIsOpen(false)} 
        />
      )}

      {/* Sidebar Content */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-secondary flex flex-col h-screen border-r border-border text-secondary-foreground transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        
        {/* Mobile Close Button (inside drawer) */}
        <div className="md:hidden absolute top-4 right-4">
          <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 border-b border-white/10 mt-8 md:mt-0">
          <div className="flex items-center gap-3 mb-2">
            <img 
              src="/assets/logo-circle.png" 
              alt="SLN Jewels Logo" 
              className="h-8 w-auto object-contain rounded-full hidden md:block"
            />
            <h2 className="text-lg font-serif font-bold text-accent tracking-wide uppercase leading-tight">Sri Lakshmi<br/>Narayana</h2>
          </div>
          <p className="text-xs text-white/50 tracking-widest uppercase mt-2">Workspace</p>
        </div>

        <div className="p-4 flex items-center gap-3 border-b border-white/10 bg-white/5">
          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-primary font-bold">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-sm">{user.full_name || user.username}</p>
            <p className="text-xs text-white/50 capitalize">{user.role}</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => {
              if (!item.roles.includes(user.role)) return null;
              const isActive = pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                      isActive 
                        ? "bg-accent/10 text-accent" 
                        : "text-white/70 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <item.icon className={`h-5 w-5 ${isActive ? "text-accent" : "text-white/50"}`} />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-white/10 hidden md:block">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Secure Logout
          </button>
        </div>
      </div>
    </>
  );
}
