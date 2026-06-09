import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import axios from 'axios';
import { Button } from '../ui/button';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

export const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', icon: '', order: 0 });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/admin/categories`);
      if (response.data.success) {
        setCategories(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name || '',
        description: category.description || '',
        icon: category.icon || '',
        order: category.order || 0
      });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', description: '', icon: '', order: 0 });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const response = editingCategory
        ? await axios.put(`${API_URL}/api/admin/categories/${editingCategory.id}`, formData)
        : await axios.post(`${API_URL}/api/admin/categories`, formData);

      const result = response?.data;
      if (!result || result.success !== true) {
        throw new Error(result?.message || 'Save failed');
      }

      handleCloseModal();
      try {
        await fetchCategories();
      } catch (refreshError) {
        console.error('Error refreshing categories after save:', refreshError);
        alert('Category saved, but the list could not refresh automatically. Please reload the page.');
      }
    } catch (error) {
      console.error('Error saving category:', error, error.response?.data || error.message);
      const errorMessage = error.response?.data?.detail || error.response?.data?.message || error.message || 'Unknown error';
      alert(`Failed to save category: ${errorMessage}`);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await axios.delete(`${API_URL}/api/admin/categories/${id}`);
        fetchCategories();
      } catch (error) {
        console.error('Error deleting category:', error);
        alert('Failed to delete category');
      }
    }
  };

  return (
    <div className="max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Categories Management</h1>
          <p className="text-slate-400 mt-1">Manage activity categories</p>
        </div>
        <Button 
          onClick={() => handleOpenModal()} 
          className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Category</span>
        </Button>
      </div>

      {loading ? (
        <div className="text-white">Loading categories...</div>
      ) : (
        <div className="space-y-10">
          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <div 
                  key={cat.id} 
                  className="bg-[#111827] border border-slate-800 rounded-xl p-5 hover:border-slate-600 transition-all cursor-pointer group"
                  onClick={() => handleOpenModal(cat)}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                      </svg>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold bg-slate-800 text-slate-300 px-2 py-1 rounded-md">Order: {cat.order || 0}</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDelete(cat.id); }}
                        className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-white font-bold text-lg mb-1">{cat.name}</h3>
                  <p className="text-slate-500 text-sm">Icon: {cat.icon || 'Folder'}</p>
                </div>
              ))}
              {categories.length === 0 && <p className="text-slate-500">No categories added yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0f172a] rounded-2xl w-full max-w-md border border-slate-800 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#0b1120]">
              <h3 className="text-xl font-bold text-white">
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Category Name *</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                    placeholder="e.g. Creative & Art Activities"
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Display Order Preference</label>
                  <input 
                    type="number" 
                    value={formData.order}
                    onChange={(e) => setFormData({...formData, order: parseInt(e.target.value) || 0})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                    placeholder="e.g. 1, 2, 3..."
                  />
                  <p className="text-xs text-slate-500 mt-1">Lower number shows up first.</p>
                </div>
              </div>
              <div>
                <label className="block text-slate-400 text-sm font-medium mb-2">Description</label>
                <textarea 
                  value={formData.description || ''}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors resize-none"
                  rows="3"
                  placeholder="Short description of this category"
                ></textarea>
              </div>
              <div>
                <label className="block text-slate-400 text-sm font-medium mb-2">Icon Name (optional)</label>
                <input 
                  type="text" 
                  value={formData.icon || ''}
                  onChange={(e) => setFormData({...formData, icon: e.target.value})}
                  className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                  placeholder="e.g. Palette, Camera"
                />
              </div>
              <div className="pt-4 flex space-x-3">
                <Button 
                  type="button" 
                  onClick={handleCloseModal}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 rounded-xl"
                >
                  {editingCategory ? 'Update' : 'Save'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
