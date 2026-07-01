"use client";

import { useEffect, useState, useRef } from "react";
import { Package, Plus, Trash2, Edit, UploadCloud, X, Check, XCircle } from "lucide-react";
import Image from "next/image";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Add New Product States
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [weight, setWeight] = useState("");
  const [va, setVa] = useState("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  
  // Inline Edit States
  const [editRowId, setEditRowId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});
  const [isSavingInline, setIsSavingInline] = useState(false);

  // Zoom Image State
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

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

  // Add New Product
  const handleSaveNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !categoryId || !price) return;
    
    setIsAdding(true);
    
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title, description, category_id: categoryId, 
          price_inr: price, stock_count: stock, 
          weight_grams: weight, va_percentage: va,
          image: imageBase64 
        })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setProducts(prev => [data.product, ...prev]);
        alert("Success: Product created and image uploaded.");
        
        // Reset form
        setTitle("");
        setDescription("");
        setPrice("");
        setStock("");
        setWeight("");
        setVa("");
        setImageBase64(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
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
        // Success
      } else {
        setProducts(tempProducts); // Rollback
        alert("Error: " + data.error);
      }
    } catch (err) {
      setProducts(tempProducts); // Rollback
      alert("Failed to delete product");
    }
  };

  // Inline Edit Handlers
  const handleEditClick = (product: any) => {
    setEditRowId(product.id);
    setEditData({
      title: product.title,
      price_inr: product.price_inr || "",
      stock_count: product.stock_count || 0,
      category_id: product.category_id || "",
    });
  };

  const handleCancelInlineEdit = () => {
    setEditRowId(null);
    setEditData({});
  };

  const handleSaveInline = async (id: string) => {
    if (!editData.title || !editData.price_inr) return;
    
    setIsSavingInline(true);
    
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editData.title,
          price_inr: editData.price_inr,
          stock_count: editData.stock_count,
          category_id: editData.category_id
        })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setProducts(prev => prev.map(p => p.id === id ? data.product : p));
        setEditRowId(null);
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Failed to update product.");
    } finally {
      setIsSavingInline(false);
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
          <p className="text-muted-foreground mt-1">Upload products, sync images, and manage stock inline.</p>
        </div>
      </div>

      {/* Add New Product Form */}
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
            onClick={handleSaveNew}
            disabled={isAdding}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
          >
            {isAdding ? "Saving..." : <><UploadCloud className="w-4 h-4" /> Save New Product</>}
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-border shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="px-4 py-3 font-medium text-muted-foreground w-16">Image</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Product Title</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Category</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Price (INR)</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Stock</th>
              <th className="px-4 py-3 font-medium text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((prod) => {
              const isEditing = editRowId === prod.id;
              
              return (
                <tr key={prod.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div 
                      className={`w-12 h-12 relative bg-muted rounded overflow-hidden border border-border ${prod.cloudinary_url ? "cursor-zoom-in hover:opacity-80" : ""}`}
                      onClick={() => {
                        if (prod.cloudinary_url) setZoomedImage(prod.cloudinary_url);
                      }}
                    >
                      {prod.cloudinary_url ? (
                        <Image src={prod.cloudinary_url} alt={prod.title} fill className="object-cover" sizes="64px" />
                      ) : (
                        <span className="text-[10px] text-muted-foreground flex items-center justify-center h-full">N/A</span>
                      )}
                    </div>
                  </td>
                  
                  {isEditing ? (
                    <>
                      <td className="px-4 py-3">
                        <input 
                          type="text" 
                          value={editData.title} 
                          onChange={e => setEditData({...editData, title: e.target.value})} 
                          className="w-full border rounded p-1"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <select 
                          value={editData.category_id} 
                          onChange={e => setEditData({...editData, category_id: e.target.value})} 
                          className="w-full border rounded p-1 bg-white"
                        >
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input 
                          type="number" 
                          value={editData.price_inr} 
                          onChange={e => setEditData({...editData, price_inr: e.target.value})} 
                          className="w-24 border rounded p-1"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input 
                          type="number" 
                          value={editData.stock_count} 
                          onChange={e => setEditData({...editData, stock_count: e.target.value})} 
                          className="w-20 border rounded p-1"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleSaveInline(prod.id)} 
                            disabled={isSavingInline}
                            className="text-green-600 hover:bg-green-50 p-1.5 rounded-md transition-colors" 
                            title="Save"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={handleCancelInlineEdit} 
                            disabled={isSavingInline}
                            className="text-gray-500 hover:bg-gray-100 p-1.5 rounded-md transition-colors" 
                            title="Cancel"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 font-medium">{prod.title}</td>
                      <td className="px-4 py-3">{categories.find(c => c.id === prod.category_id)?.name || 'N/A'}</td>
                      <td className="px-4 py-3">₹{prod.price_inr}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${prod.stock_count <= 5 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                          {prod.stock_count} units
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleEditClick(prod)} className="text-primary hover:bg-muted p-2 rounded-md transition-colors" title="Edit Inline">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(prod.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded-md transition-colors" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Full Screen Image Zoom Modal */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" 
          onClick={() => setZoomedImage(null)}
        >
          <div className="relative w-full max-w-4xl aspect-square md:aspect-video" onClick={e => e.stopPropagation()}>
            <Image src={zoomedImage} alt="Zoomed Product" fill className="object-contain" sizes="100vw" />
            <button 
              onClick={() => setZoomedImage(null)} 
              className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
