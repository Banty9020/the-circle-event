import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, AlertTriangle, Info, Image as ImageIcon, Copy } from 'lucide-react';
import { Button } from '../ui/button';
import { formatPrice } from '../../lib/utils';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

export const ManageTrending = () => {
  const [trending, setTrending] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('existing'); // 'existing' or 'custom'
  
  const [formData, setFormData] = useState({
    title: '', category: '', price: '', image: '', order: 1, status: 'Visible'
  });
  
  const [selectedActivityId, setSelectedActivityId] = useState('');
  const [imageFileName, setImageFileName] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [trendRes, actRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/trending`),
        axios.get(`${API_URL}/api/admin/activities`)
      ]);
      if (trendRes.data.success) setTrending(trendRes.data.data);
      if (actRes.data.success) setActivities(actRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type) => {
    setModalType(type);
    setFormData({
      title: '', category: '', price: '', image: '', 
      order: trending.length + 1, status: 'Visible'
    });
    setSelectedActivityId('');
    setImageFileName('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleExistingSelection = (e) => {
    const actId = e.target.value;
    setSelectedActivityId(actId);
    if (actId) {
      const act = activities.find(a => a.id === actId);
      if (act) {
        setFormData({
          title: act.title || '',
          category: act.category || '',
          price: formatPrice(act.price) || '',
          image: act.image || '',
          order: trending.length + 1,
          status: 'Visible'
        });
        setImageFileName('');
      }
    }
  };

  const handleImageFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setImageFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        setFormData((prev) => ({ ...prev, image: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, price: formatPrice(formData.price) };
      await axios.post(`${API_URL}/api/admin/trending`, payload);
      fetchData();
      handleCloseModal();
    } catch (error) {
      console.error('Error adding trending:', error);
      alert('Failed to add trending activity');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Remove this from Trending list?')) {
      try {
        await axios.delete(`${API_URL}/api/admin/trending/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting trending:', error);
      }
    }
  };

  return (
    <div className="max-w-6xl">
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center space-x-3 text-yellow-500 mb-2">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            <h1 className="text-3xl font-bold text-white">Trending Activities Management</h1>
          </div>
          <p className="text-slate-400">Manually curate activities for the homepage trending section</p>
          <div className="flex items-center space-x-2 mt-2 text-amber-500/80 text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Only activities added here will appear in "New & Trending" section</span>
          </div>
        </div>
        <div className="flex space-x-3">
          <Button 
            onClick={() => handleOpenModal('existing')} 
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold flex items-center space-x-2"
          >
            <Copy className="w-4 h-4" />
            <span>Add from Existing</span>
          </Button>
          <Button 
            onClick={() => handleOpenModal('custom')} 
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Create Custom</span>
          </Button>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-900/20 border border-blue-800/50 rounded-xl p-5 mb-8">
        <h3 className="text-blue-400 font-semibold mb-3">How it works:</h3>
        <ul className="space-y-2 text-slate-300 text-sm list-disc pl-5">
          <li>Activities added to other categories DO NOT automatically appear here</li>
          <li>Manually add activities using "Add from Existing" or "Create Custom"</li>
          <li>Homepage displays first 6 activities from this section</li>
          <li>Drag to reorder (future feature) or edit order manually</li>
        </ul>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6">
          <p className="text-slate-400 text-sm mb-1">Total Trending Activities</p>
          <h2 className="text-4xl font-bold text-white">{trending.length}</h2>
        </div>
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 text-right">
          <p className="text-slate-400 text-sm mb-1">Visible on Homepage</p>
          <h2 className="text-4xl font-bold text-yellow-500">{Math.min(trending.length, 6)}</h2>
        </div>
      </div>

      {loading ? (
        <div className="text-white">Loading trending activities...</div>
      ) : (
        <div className="bg-[#111827] rounded-xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#1e293b] text-slate-400 text-xs uppercase tracking-wider">
                  <th className="p-4 font-semibold border-b border-slate-800">Order</th>
                  <th className="p-4 font-semibold border-b border-slate-800">Image</th>
                  <th className="p-4 font-semibold border-b border-slate-800">Title</th>
                  <th className="p-4 font-semibold border-b border-slate-800">Category</th>
                  <th className="p-4 font-semibold border-b border-slate-800">Price</th>
                  <th className="p-4 font-semibold border-b border-slate-800">Status</th>
                  <th className="p-4 font-semibold border-b border-slate-800 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {trending.map((item, idx) => (
                  <tr key={item.id} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 text-white font-bold">{item.order || idx + 1}</td>
                    <td className="p-4">
                      {item.image ? (
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-700">
                          <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center border border-slate-700">
                          <ImageIcon className="w-5 h-5 text-slate-500" />
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-white font-medium">{item.title}</td>
                    <td className="p-4 text-slate-400">{item.category}</td>
                    <td className="p-4 text-yellow-500 font-medium">{formatPrice(item.price) || '-'}</td>
                    <td className="p-4">
                      <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-xs border border-green-500/20">
                        {item.status || 'Visible'}
                      </span>
                    </td>
                    <td className="p-4 flex justify-end space-x-2 items-center mt-2">
                      <button 
                        className="p-2 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors cursor-not-allowed opacity-50"
                        title="Edit (Coming soon)"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {trending.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-400">No trending activities added yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0f172a] rounded-2xl w-full max-w-xl border border-slate-800 shadow-2xl relative max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#0b1120] rounded-t-2xl">
              <h3 className="text-xl font-bold text-white">
                {modalType === 'existing' ? 'Add From Existing Activity' : 'Create Custom Trending Item'}
              </h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
              
              {modalType === 'existing' && (
                <div>
                  <label className="block text-slate-400 text-sm font-medium mb-2">Select Activity *</label>
                  <select 
                    required
                    value={selectedActivityId}
                    onChange={handleExistingSelection}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none appearance-none"
                  >
                    <option value="" disabled>-- Select an Activity --</option>
                    {activities.map(act => (
                      <option key={act.id} value={act.id}>{act.title} ({act.category})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Title *</label>
                  <input 
                    type="text" required
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                  />
                </div>
                
                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Category *</label>
                  <input 
                    type="text" required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                  />
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Price</label>
                  <input 
                    type="text" 
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                  />
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Order</label>
                  <input 
                    type="number" 
                    value={formData.order}
                    onChange={(e) => setFormData({...formData, order: parseInt(e.target.value)})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                  />
                </div>

                <div className="col-span-full">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Upload Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="w-full text-slate-200 file:bg-slate-800 file:border file:border-slate-700 file:px-4 file:py-3 file:rounded-xl file:text-slate-200 file:bg-[#1e293b] file:border-slate-700"
                  />
                  {imageFileName && (
                    <p className="text-slate-400 text-sm mt-2">Selected: {imageFileName}</p>
                  )}
                  {formData.image && (
                    <div className="mt-4 rounded-2xl overflow-hidden border border-slate-700">
                      <img src={formData.image} alt="Preview" className="w-full h-48 object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800 flex space-x-3">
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
                  Save to Trending
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
