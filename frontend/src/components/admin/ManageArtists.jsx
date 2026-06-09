import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Search, Image as ImageIcon } from 'lucide-react';
import axios from 'axios';
import { Button } from '../ui/button';
import { formatPrice } from '../../lib/utils';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

export const ManageArtists = () => {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArtist, setEditingArtist] = useState(null);
  const [viewingArtist, setViewingArtist] = useState(null);
  const [viewingCategory, setViewingCategory] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedStateFilter, setSelectedStateFilter] = useState('');

  const INDIAN_STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", 
    "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", 
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "Chandigarh"
  ];
  
  const [formData, setFormData] = useState({
    artistName: '',
    category: '',
    price: '',
    experience: '',
    image: '',
    specialities: '',
    about: '',
    age: '',
    sex: '',
    number: '',
    address: '',
    state: '',
    aadharImage: '',
    gallery: '',
    portfolio_categories: []
  });

  useEffect(() => {
    fetchArtists();
  }, []);

  const fetchArtists = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/admin/artists`);
      if (response.data.success) {
        setArtists(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching artists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (artist = null) => {
    if (artist) {
      setEditingArtist(artist);
      setFormData({
        artistName: artist.artistName || '',
        category: artist.category || '',
        price: formatPrice(artist.price) || '',
        experience: artist.experience || '',
        image: artist.image || '',
        specialities: artist.specialities || '',
        about: artist.about || '',
        age: artist.age || '',
        sex: artist.sex || '',
        number: artist.number || '',
        address: artist.address || '',
        state: artist.state || '',
        aadharImage: artist.aadharImage || '',
        gallery: artist.gallery ? (Array.isArray(artist.gallery) ? artist.gallery.join(', ') : artist.gallery) : '',
        portfolio_categories: artist.portfolio_categories || []
      });
    } else {
      setEditingArtist(null);
      setFormData({
        artistName: '', category: '', price: '', experience: '', image: '', specialities: '', about: '',
        age: '', sex: '', number: '', address: '', state: '', aadharImage: '', gallery: '', portfolio_categories: []
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingArtist(null);
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const res = await axios.post(`${API_URL}/api/admin/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setFormData(prev => ({ ...prev, [field]: `${API_URL}${res.data.url}` }));
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleMultipleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });

    setUploading(true);
    try {
      const res = await axios.post(`${API_URL}/api/admin/upload/multiple`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        // Append new URLs to the existing gallery string
        const newUrls = res.data.urls.map(url => `${API_URL}${url}`);
        setFormData(prev => {
          const existing = prev.gallery ? prev.gallery.split(',').map(s=>s.trim()).filter(s=>s!=='') : [];
          const combined = [...existing, ...newUrls].join(', ');
          return { ...prev, gallery: combined };
        });
      }
    } catch (error) {
      console.error('Multiple upload error:', error);
      alert('Failed to upload gallery images');
    } finally {
      setUploading(false);
    }
  };

  const handleAddPortfolioCategory = () => {
    setFormData(prev => ({
      ...prev,
      portfolio_categories: [
        ...(prev.portfolio_categories || []),
        { id: Date.now().toString(), name: '', price: '', mainImage: '', galleryImages: '', gdriveLink: '' }
      ]
    }));
  };

  const handleRemovePortfolioCategory = (index) => {
    setFormData(prev => {
      const newCats = [...(prev.portfolio_categories || [])];
      newCats.splice(index, 1);
      return { ...prev, portfolio_categories: newCats };
    });
  };

  const handlePortfolioCategoryChange = (index, field, value) => {
    setFormData(prev => {
      const newCats = [...(prev.portfolio_categories || [])];
      newCats[index] = { ...newCats[index], [field]: value };
      return { ...prev, portfolio_categories: newCats };
    });
  };

  const handleCategoryFileUpload = async (e, index, field) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);

    setUploading(true);
    try {
      const res = await axios.post(`${API_URL}/api/admin/upload`, uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        handlePortfolioCategoryChange(index, field, `${API_URL}${res.data.url}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleCategoryMultipleUpload = async (e, index) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const uploadData = new FormData();
    Array.from(files).forEach(file => {
      uploadData.append('files', file);
    });

    setUploading(true);
    try {
      const res = await axios.post(`${API_URL}/api/admin/upload/multiple`, uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        const newUrls = res.data.urls.map(url => `${API_URL}${url}`);
        setFormData(prev => {
          const newCats = [...(prev.portfolio_categories || [])];
          const existingStr = newCats[index].galleryImages || '';
          const existing = existingStr ? existingStr.split(',').map(s=>s.trim()).filter(s=>s!=='') : [];
          newCats[index].galleryImages = [...existing, ...newUrls].join(', ');
          return { ...prev, portfolio_categories: newCats };
        });
      }
    } catch (error) {
      console.error('Multiple upload error:', error);
      alert('Failed to upload gallery images');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, price: formatPrice(formData.price) };
      if (typeof payload.gallery === 'string') {
          payload.gallery = payload.gallery.split(',').map(s => s.trim()).filter(s => s !== '');
      }
      
      // Clean up portfolio_categories galleryImages strings into arrays for saving if needed, but we can just leave it as string and handle it on display, or convert to array. Let's convert to array for cleaner JSON.
      if (payload.portfolio_categories) {
        payload.portfolio_categories = payload.portfolio_categories.map(cat => ({
          ...cat,
          price: formatPrice(cat.price),
          galleryImages: typeof cat.galleryImages === 'string' 
            ? cat.galleryImages.split(',').map(s => s.trim()).filter(s => s !== '')
            : cat.galleryImages
        }));
      }

      const response = editingArtist
        ? await axios.put(`${API_URL}/api/admin/artists/${editingArtist.id}`, payload)
        : await axios.post(`${API_URL}/api/admin/artists`, payload);

      const result = response?.data;
      if (!result || result.success !== true) {
        throw new Error(result?.message || 'Save failed');
      }

      handleCloseModal();
      try {
        await fetchArtists();
      } catch (refreshError) {
        console.error('Error refreshing artists after save:', refreshError);
        alert('Artist saved, but the list could not refresh automatically. Please reload the page.');
      }
    } catch (error) {
      console.error('Error saving artist:', error, error.response?.data || error.message);
      const errorMessage = error.response?.data?.detail || error.response?.data?.message || error.message || 'Unknown error';
      alert(`Failed to save artist: ${errorMessage}`);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this artist?')) {
      try {
        await axios.delete(`${API_URL}/api/admin/artists/${id}`);
        fetchArtists();
      } catch (error) {
        console.error('Error deleting artist:', error);
        alert('Failed to delete artist');
      }
    }
  };

  const filteredArtists = artists.filter(a => {
    const matchesSearch = a.artistName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (a.category && a.category.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesState = selectedStateFilter === '' || 
                         (a.state && a.state === selectedStateFilter) || 
                         (a.address && a.address.toLowerCase().includes(selectedStateFilter.toLowerCase()));
                         
    return matchesSearch && matchesState;
  });

  return (
    <div className="max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Artists Management</h1>
          <p className="text-slate-400 mt-1">Manage artist portfolios</p>
        </div>
        <Button 
          onClick={() => handleOpenModal()} 
          className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Artist</span>
        </Button>
      </div>

      <div className="mb-8 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-500" />
          </div>
          <input
            type="text"
            placeholder="Search artists..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#111827] border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
          />
        </div>
        <div className="w-full md:w-64">
          <select
            value={selectedStateFilter}
            onChange={(e) => setSelectedStateFilter(e.target.value)}
            className="w-full bg-[#111827] border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors appearance-none"
          >
            <option value="">All States</option>
            {INDIAN_STATES.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-white">Loading artists...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredArtists.map((artist) => (
            <div 
              key={artist.id} 
              className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden flex flex-col hover:border-slate-700 transition-all cursor-pointer"
              onClick={() => setViewingArtist(artist)}
            >
              <div className="h-48 bg-[#1e293b] relative">
                {artist.image ? (
                  <img src={artist.image} alt={artist.artistName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-12 h-12 text-slate-600" />
                  </div>
                )}
              </div>
              
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-white leading-tight mb-2">{artist.artistName}</h3>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {artist.category ? artist.category.split(',').map((cat, idx) => (
                    <span key={idx} className="bg-slate-800 text-xs text-slate-300 px-2 py-1 rounded-full">{cat.trim()}</span>
                  )) : <span className="bg-slate-800 text-xs text-slate-500 px-2 py-1 rounded-full">Uncategorized</span>}
                </div>
                
                <div className="flex justify-between items-center mb-1">
                  <p className="text-yellow-500 font-bold text-xl">{formatPrice(artist.price) || 'Price on Request'}</p>
                  <p className="text-slate-400 text-xs">{artist.experience}</p>
                </div>
                
                <div className="text-xs text-slate-500 flex-1 space-y-1 mt-2">
                  {artist.number && <p>📞 {artist.number}</p>}
                  {(artist.age || artist.sex) && <p>👤 {artist.age ? `${artist.age} yrs` : ''} {artist.sex ? `• ${artist.sex}` : ''}</p>}
                  {artist.state && <p>📍 {artist.state}</p>}
                </div>
                
                <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-slate-800">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleOpenModal(artist); }}
                    className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(artist.id); }}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredArtists.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500 bg-[#111827] rounded-xl border border-slate-800">
              No artists found matching your search.
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto pt-20 pb-10">
          <div className="bg-[#0f172a] rounded-2xl w-full max-w-2xl border border-slate-800 shadow-2xl relative my-auto">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#0b1120] sticky top-0 z-10 rounded-t-2xl">
              <h3 className="text-xl font-bold text-white">
                {editingArtist ? 'Edit Artist' : 'Add New Artist'}
              </h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Artist Name *</label>
                  <input 
                    type="text" required
                    value={formData.artistName}
                    onChange={(e) => setFormData({...formData, artistName: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                    placeholder="e.g. Rajesh Kumar"
                  />
                </div>
                
                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Category *</label>
                  <input 
                    type="text" required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                    placeholder="e.g. Tattoo, Mehndi"
                  />
                  <p className="text-xs text-slate-500 mt-1">Separate multiple categories with commas.</p>
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Age</label>
                  <input 
                    type="number" 
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                    placeholder="e.g. 28"
                  />
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Sex</label>
                  <select 
                    value={formData.sex}
                    onChange={(e) => setFormData({...formData, sex: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Phone Number</label>
                  <input 
                    type="tel" 
                    value={formData.number}
                    onChange={(e) => setFormData({...formData, number: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                    placeholder="e.g. +91 9876543210"
                  />
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Starting Price</label>
                  <input 
                    type="text" 
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                    placeholder="e.g. ₹999"
                  />
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Experience</label>
                  <input 
                    type="text" 
                    value={formData.experience}
                    onChange={(e) => setFormData({...formData, experience: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                    placeholder="e.g. 5+ years"
                  />
                </div>
                
                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Main Image</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'image')}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-500 file:text-slate-900 hover:file:bg-yellow-600"
                  />
                  {formData.image && (
                    <div className="mt-2 text-xs text-green-400 truncate">Uploaded: {formData.image}</div>
                  )}
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Aadhar Image</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'aadharImage')}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-500 file:text-slate-900 hover:file:bg-yellow-600"
                  />
                  {formData.aadharImage && (
                    <div className="mt-2 text-xs text-green-400 truncate">Uploaded: {formData.aadharImage}</div>
                  )}
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">State</label>
                  <select 
                    value={formData.state || ''}
                    onChange={(e) => setFormData({...formData, state: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none"
                  >
                    <option value="">Select State</option>
                    {INDIAN_STATES.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-full md:col-span-1">
                  <label className="block text-slate-400 text-sm font-medium mb-2">Full Address</label>
                  <textarea 
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none resize-none"
                    rows="2"
                    placeholder="Enter complete address..."
                  ></textarea>
                </div>

                <div className="col-span-full mt-4 border-t border-slate-800 pt-6">
                  <div className="flex justify-between items-center mb-4">
                    <label className="block text-slate-200 text-lg font-bold">Portfolio Categories</label>
                    <Button 
                      type="button" 
                      onClick={handleAddPortfolioCategory}
                      className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 text-sm py-1 px-3 rounded-lg"
                    >
                      + Add Category
                    </Button>
                  </div>
                  
                  {formData.portfolio_categories && formData.portfolio_categories.length > 0 ? (
                    <div className="space-y-6">
                      {formData.portfolio_categories.map((cat, index) => (
                        <div key={cat.id || index} className="bg-[#111827] border border-slate-700 rounded-xl p-4 relative">
                          <button 
                            type="button"
                            onClick={() => handleRemovePortfolioCategory(index)}
                            className="absolute top-2 right-2 text-slate-500 hover:text-red-500 bg-slate-800 p-1 rounded-full"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-slate-400 text-sm mb-1">Category Name</label>
                              <input 
                                type="text" 
                                value={cat.name}
                                onChange={(e) => handlePortfolioCategoryChange(index, 'name', e.target.value)}
                                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-yellow-500 outline-none"
                                placeholder="e.g. Tattoo"
                              />
                            </div>
                            <div>
                              <label className="block text-slate-400 text-sm mb-1">Starting Price</label>
                              <input 
                                type="text" 
                                value={cat.price}
                                onChange={(e) => handlePortfolioCategoryChange(index, 'price', e.target.value)}
                                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-yellow-500 outline-none"
                                placeholder="e.g. ₹5,000"
                              />
                            </div>
                            <div>
                              <label className="block text-slate-400 text-sm mb-1">Main Image</label>
                              <input 
                                type="file" 
                                accept="image/*"
                                onChange={(e) => handleCategoryFileUpload(e, index, 'mainImage')}
                                className="w-full text-sm text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:bg-yellow-500 file:text-slate-900 cursor-pointer"
                              />
                              {cat.mainImage && <p className="text-xs text-green-400 mt-1 truncate" title={cat.mainImage}>Uploaded!</p>}
                            </div>
                            <div>
                              <label className="block text-slate-400 text-sm mb-1">Gallery Images (3-4 max)</label>
                              <input 
                                type="file" 
                                multiple
                                accept="image/*"
                                onChange={(e) => handleCategoryMultipleUpload(e, index)}
                                className="w-full text-sm text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:bg-yellow-500 file:text-slate-900 cursor-pointer"
                              />
                              {cat.galleryImages && <p className="text-xs text-green-400 mt-1 truncate" title={cat.galleryImages}>Uploaded!</p>}
                            </div>
                            <div className="col-span-full">
                              <label className="block text-slate-400 text-sm mb-1">Google Drive Link</label>
                              <input 
                                type="url" 
                                value={cat.gdriveLink || ''}
                                onChange={(e) => handlePortfolioCategoryChange(index, 'gdriveLink', e.target.value)}
                                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-yellow-500 outline-none"
                                placeholder="https://drive.google.com/..."
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm mb-4">No portfolio categories added yet.</p>
                  )}
                  
                  {/* Legacy simple gallery logic fallback if they want it */}
                  <div className="mt-8 pt-4 border-t border-slate-800">
                    <label className="block text-slate-500 text-sm font-medium mb-2">Legacy General Gallery (Optional)</label>
                    <input 
                      type="file" 
                      multiple
                      accept="image/*"
                      onChange={handleMultipleUpload}
                      className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-500 file:text-slate-900 mb-2"
                    />
                    <p className="text-xs text-slate-600 mb-2 truncate">{formData.gallery}</p>
                  </div>
                </div>

                <div className="col-span-full">
                  <label className="block text-slate-400 text-sm font-medium mb-2">About / Specialities</label>
                  <textarea 
                    value={formData.about}
                    onChange={(e) => setFormData({...formData, about: e.target.value})}
                    className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-yellow-500 outline-none resize-none"
                    rows="3"
                    placeholder="A brief description of their skills..."
                  ></textarea>
                </div>
              </div>

              <div className="pt-4 flex space-x-3 border-t border-slate-800 mt-6">
                <Button 
                  type="button" 
                  onClick={handleCloseModal}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl"
                  disabled={uploading}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 rounded-xl flex items-center justify-center space-x-2"
                  disabled={uploading}
                >
                  {uploading ? (
                    <span>Uploading...</span>
                  ) : (
                    <span>{editingArtist ? 'Update Artist' : 'Save Artist'}</span>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {viewingArtist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto pt-20 pb-10" onClick={() => setViewingArtist(null)}>
          <div className="bg-[#0f172a] rounded-2xl w-full max-w-4xl border border-slate-800 shadow-2xl relative my-auto overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#0b1120] sticky top-0 z-10">
              <h3 className="text-xl font-bold text-white">Artist Details</h3>
              <button onClick={() => setViewingArtist(null)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[75vh]">
              <div className="flex flex-col md:flex-row gap-8">
                {/* Left Col - Image */}
                <div className="w-full md:w-1/3">
                  <div className="w-full aspect-square rounded-2xl bg-[#1e293b] overflow-hidden border border-slate-800">
                    {viewingArtist.image ? (
                      <img src={viewingArtist.image} alt={viewingArtist.artistName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-16 h-16 text-slate-600" />
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Right Col - Details */}
                <div className="w-full md:w-2/3 space-y-6">
                  <div>
                    <h2 className="text-3xl font-bold text-white mb-2">{viewingArtist.artistName}</h2>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {viewingArtist.category ? viewingArtist.category.split(',').map((cat, idx) => (
                        <span key={idx} className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 px-3 py-1 rounded-full text-sm font-medium">{cat.trim()}</span>
                      )) : null}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 bg-[#111827] p-4 rounded-xl border border-slate-800">
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Starting Price</p>
                      <p className="text-white font-medium">{formatPrice(viewingArtist.price) || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Experience</p>
                      <p className="text-white font-medium">{viewingArtist.experience || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Age / Sex</p>
                      <p className="text-white font-medium">
                        {viewingArtist.age || '-'} / {viewingArtist.sex || '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Phone</p>
                      <p className="text-white font-medium">{viewingArtist.number || 'N/A'}</p>
                    </div>
                  </div>
                  
                  {(viewingArtist.address || viewingArtist.state) && (
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Location</p>
                      <p className="text-slate-300">
                        {viewingArtist.address}
                        {viewingArtist.address && viewingArtist.state ? ', ' : ''}
                        {viewingArtist.state}
                      </p>
                    </div>
                  )}
                  
                  {viewingArtist.about && (
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">About / Specialities</p>
                      <p className="text-slate-300 whitespace-pre-wrap">{viewingArtist.about}</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Media Section */}
              <div className="mt-10 border-t border-slate-800 pt-8">
                <h4 className="text-xl font-bold text-white mb-6">Media & Gallery</h4>
                
                {viewingArtist.aadharImage && (
                  <div className="mb-8">
                    <p className="text-slate-400 mb-3">Aadhar ID Image</p>
                    <div className="w-full max-w-sm rounded-xl overflow-hidden border border-slate-700 bg-[#1e293b]">
                      <img src={viewingArtist.aadharImage} alt="Aadhar ID" className="w-full object-cover" />
                    </div>
                  </div>
                )}
                
                {viewingArtist.portfolio_categories && viewingArtist.portfolio_categories.length > 0 && (
                  <div className="mb-8">
                    <p className="text-slate-400 mb-3">Portfolio Categories</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {viewingArtist.portfolio_categories.map((cat, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => setViewingCategory(cat)}
                          className="bg-[#111827] border border-slate-700 rounded-xl overflow-hidden cursor-pointer hover:border-yellow-500 transition-colors group relative aspect-[4/3]"
                        >
                          {cat.mainImage ? (
                            <img src={cat.mainImage} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#1e293b]">
                              <ImageIcon className="w-8 h-8 text-slate-600" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent"></div>
                          <div className="absolute bottom-0 left-0 right-0 p-4">
                            <h5 className="text-white font-bold text-lg">{cat.name}</h5>
                            <p className="text-yellow-500 font-medium text-sm">{cat.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {viewingArtist.gallery && viewingArtist.gallery.length > 0 && (
                  <div>
                    <p className="text-slate-400 mb-3">Legacy Gallery</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {typeof viewingArtist.gallery === 'string' 
                        ? viewingArtist.gallery.split(',').map(s=>s.trim()).filter(s=>s!=='').map((url, idx) => (
                          <div key={idx} className="aspect-square rounded-xl overflow-hidden bg-[#1e293b] border border-slate-700">
                            <img src={url} alt={`Gallery ${idx+1}`} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                          </div>
                        ))
                        : (Array.isArray(viewingArtist.gallery) ? viewingArtist.gallery.map((url, idx) => (
                          <div key={idx} className="aspect-square rounded-xl overflow-hidden bg-[#1e293b] border border-slate-700">
                            <img src={url} alt={`Gallery ${idx+1}`} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                          </div>
                        )) : null)
                      }
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inner Category Details Modal */}
      {viewingCategory && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto pt-20 pb-10" onClick={() => setViewingCategory(null)}>
          <div className="bg-[#0f172a] rounded-2xl w-full max-w-2xl border border-slate-800 shadow-2xl relative my-auto overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#0b1120] sticky top-0 z-10">
              <div>
                <h3 className="text-xl font-bold text-white">{viewingCategory.name}</h3>
                <p className="text-yellow-500 text-sm font-medium">{viewingCategory.price}</p>
              </div>
              <button onClick={() => setViewingCategory(null)} className="text-slate-400 hover:text-white transition-colors bg-slate-800 p-2 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-8">
                {viewingCategory.galleryImages && (typeof viewingCategory.galleryImages === 'string' ? viewingCategory.galleryImages.split(',') : viewingCategory.galleryImages).map(s => typeof s === 'string' ? s.trim() : s).filter(s => s !== '').map((img, idx) => (
                  <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-slate-700 bg-[#1e293b]">
                    <img src={img} alt={`Category ${idx+1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
                {(!viewingCategory.galleryImages || viewingCategory.galleryImages.length === 0) && (
                  <div className="col-span-full py-8 text-center text-slate-500">
                    No additional images for this category.
                  </div>
                )}
              </div>

              {viewingCategory.gdriveLink && (
                <div className="text-center pt-4 border-t border-slate-800">
                  <a 
                    href={viewingCategory.gdriveLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 px-8 rounded-full transition-colors"
                  >
                    View More on Google Drive
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
