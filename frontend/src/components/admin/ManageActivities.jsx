import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Image as ImageIcon } from 'lucide-react';
import axios from 'axios';
import { Button } from '../ui/button';
import { formatPrice } from '../../lib/utils';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

export const ManageActivities = () => {
  const [activities, setActivities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [imageFileName, setImageFileName] = useState('');
  const [formData, setFormData] = useState({ 
    title: '', category: '', description: '', price: '', image: '', parent_service: '' 
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [actRes, catRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/activities`),
        axios.get(`${API_URL}/api/admin/categories`)
      ]);
      
      if (actRes.data.success) setActivities(actRes.data.data);
      if (catRes.data.success) setCategories(catRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (activity = null) => {
    if (activity) {
      setEditingActivity(activity);
      setFormData({
        title: activity.title || '',
        category: activity.category || '',
        description: activity.description || '',
        price: formatPrice(activity.price) || '',
        image: activity.image || '',
        parent_service: activity.parent_service || ''
      });
      setImageFileName('');
    } else {
      setEditingActivity(null);
      setFormData({ title: '', category: '', description: '', price: '', image: '', parent_service: '' });
      setImageFileName('');
    }
    setIsModalOpen(true);
  };

  const handleImageFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setImageFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingActivity(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, price: formatPrice(formData.price) };
      const response = editingActivity
        ? await axios.put(`${API_URL}/api/admin/activities/${editingActivity.id}`, payload)
        : await axios.post(`${API_URL}/api/admin/activities`, payload);

      const result = response?.data;
      if (!result || result.success !== true) {
        throw new Error(result?.message || 'Save failed');
      }

      handleCloseModal();
      try {
        await fetchData();
      } catch (refreshError) {
        console.error('Error refreshing activities after save:', refreshError);
        alert('Activity saved, but the list could not refresh automatically. Please reload the page.');
      }
    } catch (error) {
      console.error('Error saving activity:', error, error.response?.data || error.message);
      const errorMessage = error.response?.data?.detail || error.response?.data?.message || error.message || 'Unknown error';
      alert(`Failed to save activity: ${errorMessage}`);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this activity?')) {
      try {
        await axios.delete(`${API_URL}/api/admin/activities/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting activity:', error);
        alert('Failed to delete activity');
      }
    }
  };

  // Helper to get parent services (activities with no parent_service themselves)
  const parentServices = activities.filter(a => !a.parent_service);

  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredActivities = activities.filter(a => 
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (a.category && a.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-6xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Activities Management</h1>
          <p className="text-slate-400 mt-1">Manage all services and activities</p>
        </div>
        <Button 
          onClick={() => handleOpenModal()} 
          className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Activity</span>
        </Button>
      </div>

      <div className="mb-6 relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Search activities..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-96 bg-[#111827] border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
        />
      </div>

      {loading ? (
        <div className="text-white">Loading activities...</div>
      ) : (
        <div className="bg-[#111827] rounded-xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#1e293b] text-slate-400 text-xs uppercase tracking-wider">
                  <th className="p-4 font-semibold border-b border-slate-800 w-24">IMAGE</th>
                  <th className="p-4 font-semibold border-b border-slate-800">TITLE</th>
                  <th className="p-4 font-semibold border-b border-slate-800">CATEGORY</th>
                  <th className="p-4 font-semibold border-b border-slate-800">PRICE</th>
                  <th className="p-4 font-semibold border-b border-slate-800">RATING</th>
                  <th className="p-4 font-semibold border-b border-slate-800 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredActivities.map((act) => (
                  <tr key={act.id} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                    <td className="p-4">
                      {act.image ? (
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-700">
                          <img src={act.image} alt={act.title} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center border border-slate-700">
                          <ImageIcon className="w-5 h-5 text-slate-500" />
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-white font-medium">{act.title}</td>
                    <td className="p-4 text-slate-400">{act.category}</td>
                    <td className="p-4 text-yellow-500 font-bold">{formatPrice(act.price) || '₹0'}</td>
                    <td className="p-4 text-slate-400">
                      {act.rating || '4.8'} ({act.reviews || '156'})
                    </td>
                    <td className="p-4 flex justify-end space-x-3 items-center mt-2">
                      <button 
                        onClick={() => handleOpenModal(act)}
                        className="p-1.5 text-blue-400 hover:bg-blue-400/10 rounded-md border border-slate-700 hover:border-blue-400/50 transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(act.id)}
                        className="p-1.5 text-red-400 hover:bg-red-400/10 rounded-md border border-slate-700 hover:border-red-400/50 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredActivities.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-400">No activities found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto pt-24 pb-12">
          <div className="bg-[#0f172a] rounded-2xl w-full max-w-2xl border border-slate-800 shadow-2xl relative my-auto">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#0b1120] sticky top-0 z-10 rounded-t-2xl">
              <h3 className="text-xl font-bold text-white">
                {editingActivity ? 'Edit Activity' : 'Add New Activity'}
              </h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Title *</label>
                  <input 
                    type="text" required
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                    placeholder="e.g. Caricature Artist"
                  />
                </div>
                
                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Main Category *</label>
                  <select 
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none appearance-none"
                  >
                    <option value="" disabled>Select a Category</option>
                    {categories.filter(c => c.type === 'main').map(cat => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                    {/* Fallbacks if DB has issues */}
                    <option value="Creative & Art Activities">Creative & Art Activities</option>
                    <option value="Beauty & Fashion">Beauty & Fashion</option>
                    <option value="Entertainment & Performers">Entertainment & Performers</option>
                  </select>
                </div>

                <div className="col-span-full">
                  <label className="block text-slate-400 text-sm font-medium mb-2">
                    Parent Service (Optional)
                    <span className="text-xs ml-2 text-slate-500 font-normal">Select if this is a sub-type (like 'Mini Caricature' under 'Caricature Artist')</span>
                  </label>
                  <select 
                    value={formData.parent_service || ''}
                    onChange={(e) => setFormData({...formData, parent_service: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none appearance-none"
                  >
                    <option value="">-- This is a Parent Service --</option>
                    {parentServices.filter(p => p.id !== editingActivity?.id).map(parent => (
                      <option key={parent.id} value={parent.title}>{parent.title}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Price (Optional)</label>
                  <input 
                    type="text" 
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                    placeholder="e.g. ₹2,999"
                  />
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Upload Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="w-full text-slate-200 file:bg-slate-800 file:border file:border-slate-700 file:px-4 file:py-3 file:rounded-xl file:text-slate-200 file:bg-[#1e293b]"
                  />
                  {imageFileName && (
                    <p className="text-slate-400 text-sm mt-2">Selected: {imageFileName}</p>
                  )}
                  {formData.image && (
                    <div className="mt-4 rounded-2xl overflow-hidden border border-slate-700">
                      <img src={formData.image} alt="Preview" className="w-full h-40 object-cover" />
                    </div>
                  )}
                </div>

                <div className="col-span-full">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Description</label>
                  <textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none resize-none"
                    rows="4"
                    placeholder="Describe the service..."
                  ></textarea>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800 flex space-x-3 mt-4">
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
                  {editingActivity ? 'Update Activity' : 'Save Activity'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
