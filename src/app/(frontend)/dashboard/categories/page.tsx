"use client";

import { useEffect, useState } from "react";
import { FolderTree, Plus, Trash2, Edit } from "lucide-react";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCatName, setNewCatName] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState("");

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;
    setIsAdding(true);
    
    // Optimistic UI
    const tempId = Date.now().toString();
    const optimisticCat = { id: tempId, name: newCatName, slug: newCatName.toLowerCase().replace(/ /g, '-'), created_at: new Date().toISOString() };
    setCategories(prev => [optimisticCat, ...prev]);

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCatName })
      });
      const data = await res.json();
      if (res.ok) {
        setCategories(prev => prev.map(c => c.id === tempId ? data.category : c));
        setNewCatName("");
        alert("Success: Category created."); // Simple toast replacement
      } else {
        setCategories(prev => prev.filter(c => c.id !== tempId));
        alert("Error: " + data.error);
      }
    } catch (err) {
      setCategories(prev => prev.filter(c => c.id !== tempId));
    } finally {
      setIsAdding(false);
    }
  };

  const handleEditSubmit = async (id: string) => {
    if (!editCatName) return;
    
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editCatName })
      });
      const data = await res.json();
      
      if (res.ok) {
        setCategories(prev => prev.map(c => c.id === id ? data.category : c));
        setEditingId(null);
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Failed to update category");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? This will fail if products still exist in this category.")) return;
    
    // Optimistic Delete
    const original = [...categories];
    setCategories(prev => prev.filter(c => c.id !== id));

    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        alert("Error: " + data.error);
        setCategories(original); // Revert
      }
    } catch (err) {
      setCategories(original);
    }
  };

  if (loading) return <div>Loading Categories...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-3">
          <FolderTree className="w-8 h-8 text-accent" />
          Category Management
        </h1>
        <p className="text-muted-foreground mt-1">Organize your product catalog.</p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-border shadow-sm flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2 text-primary">New Category Name</label>
          <input 
            type="text" 
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            className="w-full border-border rounded-md shadow-sm focus:ring-accent focus:border-accent p-2 border bg-background"
            placeholder="e.g., Diamond Rings"
          />
        </div>
        <button 
          onClick={handleAdd}
          disabled={isAdding || !newCatName}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="px-6 py-3 font-medium text-muted-foreground">Category Name</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Slug</th>
              <th className="px-6 py-3 font-medium text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-muted/30">
                <td className="px-6 py-4 font-medium">
                  {editingId === cat.id ? (
                    <input 
                      type="text" 
                      value={editCatName} 
                      onChange={e => setEditCatName(e.target.value)} 
                      className="border rounded p-1 w-full"
                    />
                  ) : (
                    cat.name
                  )}
                </td>
                <td className="px-6 py-4 text-muted-foreground font-mono text-xs">{cat.slug}</td>
                <td className="px-6 py-4 text-right">
                  {editingId === cat.id ? (
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleEditSubmit(cat.id)} className="text-green-600 font-medium hover:underline text-sm px-2">Save</button>
                      <button onClick={() => setEditingId(null)} className="text-muted-foreground hover:underline text-sm px-2">Cancel</button>
                    </div>
                  ) : (
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => { setEditingId(cat.id); setEditCatName(cat.name); }} 
                        className="text-primary hover:bg-muted p-2 rounded-md"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(cat.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded-md">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
