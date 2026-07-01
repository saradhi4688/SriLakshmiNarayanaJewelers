"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/frontend/components/dashboard/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (!res.ok) throw new Error("Not authenticated");
        return res.json();
      })
      .then((data) => {
        setUser(data.user);
        
        // Enforce RBAC constraints strictly on the frontend
        if (data.user.role === "employee") {
          if (pathname.includes("/dashboard/employees") || pathname.includes("/dashboard/audit")) {
            router.push("/dashboard");
          }
        }
        setLoading(false);
      })
      .catch(() => router.push("/login"));
  }, [router, pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Prevent flash of unauthorized content if redirect is in progress
  if (user?.role === "employee" && (pathname.includes("/dashboard/employees") || pathname.includes("/dashboard/audit"))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive">Access Denied</h2>
          <p className="text-muted-foreground mt-2">You do not have administrative privileges to view this area.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-muted/30">
      <Sidebar user={user} />
      <div className="flex-1 overflow-auto">
        <main className="p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
