import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Plus, Trash2, Shield } from 'lucide-react';
import { Button } from '../ui/button';

export const ManageStaff = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/admin/auth/staff`);
      if (response.data.success) {
        setStaff(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to load staff members');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/admin/auth/staff`, formData);
      if (response.data.success) {
        toast.success('Staff account created');
        setFormData({ name: '', email: '', password: '' });
        fetchStaff();
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create staff account');
    }
  };

  const handleDelete = async (email) => {
    if (window.confirm(`Remove staff access for ${email}?`)) {
      try {
        await axios.delete(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/admin/auth/staff/${email}`);
        toast.success('Staff removed');
        fetchStaff();
      } catch (error) {
        toast.error('Failed to remove staff');
      }
    }
  };

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Shield className="w-8 h-8 text-yellow-500" />
          Staff Management
        </h1>
        <p className="text-slate-400 mt-1">Create and manage assistant accounts. Staff cannot access settings or this page.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Form */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Add New Staff</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-slate-400 text-sm mb-2">Name</label>
              <input 
                type="text" required value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-2 text-white"
                placeholder="e.g. Rahul Kumar"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-2">Email Address</label>
              <input 
                type="email" required value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-2 text-white"
                placeholder="staff@example.com"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-2">Assign Password</label>
              <input 
                type="password" required value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-2 text-white"
                placeholder="••••••••"
              />
            </div>
            <Button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold mt-4">
              <Plus className="w-4 h-4 mr-2" /> Add Staff Account
            </Button>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-2">
          <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-800">
              <h2 className="text-xl font-bold text-white">Active Staff Accounts</h2>
            </div>
            
            {loading ? (
              <div className="p-6 text-slate-400">Loading...</div>
            ) : staff.length === 0 ? (
              <div className="p-6 text-slate-500 text-center py-12">
                No staff accounts created yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-800">
                {staff.map((s) => (
                  <div key={s.email} className="p-6 flex justify-between items-center hover:bg-[#1e293b] transition-colors">
                    <div>
                      <h3 className="text-white font-bold">{s.name}</h3>
                      <p className="text-slate-400 text-sm">{s.email}</p>
                      <span className="inline-block mt-2 px-2 py-1 bg-slate-800 text-xs text-slate-300 rounded">
                        Role: {s.role.toUpperCase()}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleDelete(s.email)}
                      className="p-3 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                      title="Remove Access"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
