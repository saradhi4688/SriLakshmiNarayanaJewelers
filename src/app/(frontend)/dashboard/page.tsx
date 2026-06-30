"use client";

import { useEffect, useState } from "react";
import { Package, FolderTree, AlertTriangle, IndianRupee } from "lucide-react";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load stats", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="animate-pulse">Loading Analytics Hub...</div>;
  if (!stats) return <div className="text-destructive">Failed to load analytics data.</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Analytics Hub</h1>
        <p className="text-muted-foreground mt-1">Live aggregate statistics directly from the database.</p>
      </div>
      
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Valuation</p>
              <h3 className="text-2xl font-bold mt-2">
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(stats.totalValuation)}
              </h3>
            </div>
            <div className="p-3 bg-green-100 text-green-700 rounded-lg">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Unique Items</p>
              <h3 className="text-2xl font-bold mt-2">{stats.totalUniqueItems}</h3>
            </div>
            <div className="p-3 bg-blue-100 text-blue-700 rounded-lg">
              <Package className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Low Stock Alerts</p>
              <h3 className="text-2xl font-bold mt-2 text-amber-600">{stats.lowStockCount}</h3>
            </div>
            <div className="p-3 bg-amber-100 text-amber-700 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Categories</p>
              <h3 className="text-2xl font-bold mt-2">{stats.categorySegmentation.length}</h3>
            </div>
            <div className="p-3 bg-purple-100 text-purple-700 rounded-lg">
              <FolderTree className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Category Segmentation */}
      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold">Inventory Segmentation</h3>
          <p className="text-sm text-muted-foreground">Distribution of active products across categories.</p>
        </div>
        <div className="p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-3 font-medium text-muted-foreground">Category Name</th>
                <th className="px-6 py-3 font-medium text-muted-foreground text-right">Product Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {stats.categorySegmentation.map((seg: any) => (
                <tr key={seg.category} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-medium">{seg.category}</td>
                  <td className="px-6 py-4 text-right">{seg.count} items</td>
                </tr>
              ))}
              {stats.categorySegmentation.length === 0 && (
                <tr>
                  <td colSpan={2} className="px-6 py-8 text-center text-muted-foreground">No categories found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
