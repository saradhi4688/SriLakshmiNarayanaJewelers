"use client";

import { useEffect, useState, useRef } from "react";
import { Package, Plus, Trash2, Edit, UploadCloud } from "lucide-react";
import Image from "next/image";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [weight, setWeight] = useState("");
  const [va, setVa] = useState("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories")
      ]);
      const prods = await prodRes.json();
      const cats = await catRes.json();
      setProducts(prods.products || []);
      setCategories(cats.categories || []);
      if (cats.categories?.length > 0) setCategoryId(cats.categories[0].id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleEditClick = (product: any) => {
    setEditingProductId(product.id);
    setTitle(product.title);
    setDescription(product.description || "");
    setCategoryId(product.category_id || "");
    setPrice(product.price_inr?.toString() || "");
    setStock(product.stock_count?.toString() || "");
    setWeight(product.weight_grams?.toString() || "");
    setVa(product.va_percentage?.toString() || "");
    setImageBase64(null); // Clear image base64, they can upload a new one if they want
    if (fileInputRef.current) fileInputRef.current.value = "";
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setTitle("");
    setDescription("");
    setCategoryId("");
    setPrice("");
    setStock("");
    setWeight("");
    setVa("");
    setImageBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !categoryId || !price) return;
    
    setIsAdding(true);
    
    const url = editingProductId ? `/api/products/${editingProductId}` : "/api/products";
    const method = editingProductId ? "PUT" : "POST";
    
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title, description, category_id: categoryId, 
          price_inr: price, stock_count: stock, 
          weight_grams: weight, va_percentage: va,
          image: imageBase64 // Will only process if new image provided
        })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        if (editingProductId) {
          setProducts(prev => prev.map(p => p.id === editingProductId ? data.product : p));
          alert("Success: Product updated.");
        } else {
          setProducts(prev => [data.product, ...prev]);
          alert("Success: Product created and image uploaded.");
        }
        
        handleCancelEdit();
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Failed to save product.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product? The image will be removed from Cloudinary.")) return;
    
    // Optimistic delete
    const tempProducts = [...products];
    setProducts(prev => prev.filter(p => p.id !== id));

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        alert("Success: Product deleted completely.");
      } else {
        setProducts(tempProducts); // Rollback
        alert("Error: " + data.error);
      }
    } catch (err) {
      setProducts(tempProducts); // Rollback
      alert("Failed to delete product");
    }
  };

  if (loading) return <div>Loading Inventory...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-3">
            <Package className="w-8 h-8 text-accent" />
            Inventory Management
          </h1>
          <p className="text-muted-foreground mt-1">Upload products, sync images, and manage stock.</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
        <h3 className="font-semibold mb-4 text-lg">Add New Product</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full border rounded p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full border rounded p-2 bg-white">
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Price (INR)</label>
            <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="w-full border rounded p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock Count</label>
            <input type="number" value={stock} onChange={e => setStock(e.target.value)} className="w-full border rounded p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Weight (Grams)</label>
            <input type="number" step="0.01" value={weight} onChange={e => setWeight(e.target.value)} className="w-full border rounded p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">VA (%)</label>
            <input type="number" step="0.1" value={va} onChange={e => setVa(e.target.value)} className="w-full border rounded p-2" />
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium mb-1">Product Image</label>
            <div className="flex gap-4 items-center">
              <input type="file" accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="flex-1 border rounded p-1 text-sm" />
              {imageBase64 && <div className="w-10 h-10 relative bg-muted rounded overflow-hidden"><Image src={imageBase64} alt="Preview" fill className="object-cover" /></div>}
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleSave}
            disabled={isAdding}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
          >
            {isAdding ? "Saving..." : <><UploadCloud className="w-4 h-4" /> {editingProductId ? "Update Product" : "Save Product & Upload Image"}</>}
          </button>
          {editingProductId && (
            <button 
              onClick={handleCancelEdit}
              className="px-6 py-2 rounded-md font-medium text-muted-foreground hover:bg-muted"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="px-4 py-3 font-medium text-muted-foreground w-16">Image</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Product Title</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Price (INR)</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Stock</th>
              <th className="px-4 py-3 font-medium text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((prod) => (
              <tr key={prod.id} className="hover:bg-muted/30">
                <td className="px-4 py-3">
                  <div className="w-12 h-12 relative bg-muted rounded overflow-hidden border border-border">
                    {prod.cloudinary_url ? (
                      <Image src={prod.cloudinary_url} alt={prod.title} fill className="object-cover" />
                    ) : (
                      <span className="text-[10px] text-muted-foreground flex items-center justify-center h-full">N/A</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 font-medium">{prod.title}</td>
                <td className="px-4 py-3">₹{prod.price_inr}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${prod.stock_count <= 5 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                    {prod.stock_count} units
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleEditClick(prod)} className="text-primary hover:bg-muted p-2 rounded-md transition-colors" title="Edit">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(prod.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded-md transition-colors" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
