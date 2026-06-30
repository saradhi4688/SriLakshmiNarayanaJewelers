"use client";

import { useEffect, useState } from "react";
import { Users, Shield, UserX, Key, Plus, Trash2, PowerOff } from "lucide-react";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [newUsername, setNewUsername] = useState("");
  const [newFullName, setNewFullName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("employee");

  const fetchEmployees = async () => {
    try {
      const res = await fetch("/api/employees");
      const data = await res.json();
      setEmployees(data.employees || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername || !newPassword || !newFullName) return;
    setIsAdding(true);

    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: newFullName, username: newUsername, password: newPassword, role: newRole })
      });
      const data = await res.json();
      
      if (res.ok) {
        setEmployees(prev => [data.employee, ...prev]);
        setShowAddForm(false);
        setNewUsername("");
        setNewFullName("");
        setNewPassword("");
        setNewRole("employee");
        alert("Success: Employee account provisioned.");
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Failed to provision account");
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'disabled' : 'active';
    if (!confirm(`Are you sure you want to ${newStatus === 'disabled' ? 'revoke' : 'restore'} access for this account?`)) return;

    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ account_status: newStatus })
      });
      const data = await res.json();
      
      if (res.ok) {
        setEmployees(prev => prev.map(emp => emp.id === id ? { ...emp, account_status: newStatus } : emp));
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("CRITICAL WARNING: Are you sure you want to permanently delete this employee account? This action cannot be undone.")) return;

    try {
      const res = await fetch(`/api/employees/${id}`, { method: "DELETE" });
      const data = await res.json();
      
      if (res.ok) {
        setEmployees(prev => prev.filter(emp => emp.id !== id));
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Failed to delete account");
    }
  };

  if (loading) return <div>Loading Employee Data...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-3">
            <Users className="w-8 h-8 text-accent" />
            Employee Controls
          </h1>
          <p className="text-muted-foreground mt-1">Administer staff accounts and security credentials.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? "Cancel" : "Provision New Account"}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl border border-border shadow-sm mb-6 animate-in slide-in-from-top-4">
          <h3 className="font-semibold mb-4 text-lg">New Security Clearance</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input type="text" required value={newFullName} onChange={e => setNewFullName(e.target.value)} className="w-full border rounded p-2" placeholder="Jane Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Username</label>
              <input type="text" required value={newUsername} onChange={e => setNewUsername(e.target.value)} className="w-full border rounded p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Temporary Password</label>
              <input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full border rounded p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Role</label>
              <select value={newRole} onChange={e => setNewRole(e.target.value)} className="w-full border rounded p-2 bg-white">
                <option value="employee">Standard Employee</option>
                <option value="admin">Administrator (Full Access)</option>
              </select>
            </div>
          </div>
          <button 
            type="submit"
            disabled={isAdding}
            className="bg-accent text-primary px-6 py-2 rounded-md font-bold hover:brightness-110 disabled:opacity-50"
          >
            {isAdding ? "Provisioning..." : "Create Account"}
          </button>
        </form>
      )}

      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="px-6 py-3 font-medium text-muted-foreground">Username</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Security Role</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Account Status</th>
              <th className="px-6 py-3 font-medium text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {employees.map((emp) => (
              <tr key={emp.id} className={`hover:bg-muted/30 transition-colors ${emp.account_status === 'disabled' ? 'opacity-60' : ''}`}>
                <td className="px-6 py-4 font-medium">{emp.username}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs uppercase font-medium ${emp.role === 'admin' ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                    {emp.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs uppercase font-medium ${emp.account_status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {emp.account_status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleToggleStatus(emp.id, emp.account_status)} 
                      className="p-2 text-muted-foreground hover:bg-muted rounded transition-colors" 
                      title={emp.account_status === 'active' ? 'Revoke Access' : 'Restore Access'}
                    >
                      <PowerOff className={`w-4 h-4 ${emp.account_status === 'active' ? 'text-amber-500' : 'text-green-500'}`} />
                    </button>
                    <button 
                      onClick={() => handleDelete(emp.id)} 
                      className="p-2 text-destructive hover:bg-destructive/10 rounded transition-colors" 
                      title="Permanently Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                  No employees found in the system.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3 text-blue-800">
        <Shield className="w-5 h-5 shrink-0" />
        <div className="text-sm">
          <strong>Security Notice:</strong> As an Administrator, you have full clearance to view this page. Standard employee accounts are blocked from accessing this API endpoint at the middleware level, and blocked from the UI natively via our secure layout wrappers.
        </div>
      </div>
    </div>
  );
}
