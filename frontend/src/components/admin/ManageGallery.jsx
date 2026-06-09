import React, { useState, useEffect } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import axios from 'axios';
import { Button } from '../ui/button';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

export const ManageGallery = () => {
  const [categories, setCategories] = useState([]);
  const [activities, setActivities] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedActivityId, setSelectedActivityId] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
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

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    setSelectedActivityId('');
    setSelectedFiles([]);
    setPreviews([]);
  };

  const handleActivityChange = (e) => {
    setSelectedActivityId(e.target.value);
    setSelectedFiles([]);
    setPreviews([]);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setSelectedFiles(prev => [...prev, ...files]);

    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const selectedActivity = activities.find(a => a.id === selectedActivityId);
  const filteredActivities = activities.filter(a => a.category === selectedCategory);

  const handleUploadAndSave = async () => {
    if (!selectedActivityId || !selectedFiles.length) return;
    setUploading(true);
    try {
      // 1. Upload files
      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append('files', file);
      });

      const uploadRes = await axios.post(`${API_URL}/api/admin/upload/multiple`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (uploadRes.data.success) {
        const newUrls = uploadRes.data.urls;
        
        // 2. Update activity
        const currentGallery = selectedActivity.gallery || [];
        const updatedGallery = [...currentGallery, ...newUrls];
        
        const payload = { ...selectedActivity, gallery: updatedGallery };
        const updateRes = await axios.put(`${API_URL}/api/admin/activities/${selectedActivity.id}`, payload);
        
        if (updateRes.data.success) {
          alert('Images uploaded and saved successfully!');
          setSelectedFiles([]);
          setPreviews([]);
          fetchData(); // Refresh data to show new gallery
        }
      }
    } catch (error) {
      console.error('Error uploading images:', error);
      alert('Failed to upload images.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imageUrl) => {
    if (!window.confirm('Are you sure you want to remove this image?')) return;
    setSaving(true);
    try {
      const currentGallery = selectedActivity.gallery || [];
      const updatedGallery = currentGallery.filter(url => url !== imageUrl);
      
      const payload = { ...selectedActivity, gallery: updatedGallery };
      const updateRes = await axios.put(`${API_URL}/api/admin/activities/${selectedActivity.id}`, payload);
      
      if (updateRes.data.success) {
        fetchData();
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      alert('Failed to delete image.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-white p-6">Loading Gallery Manager...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Gallery Management</h1>
          <p className="text-slate-400">Bulk upload images to specific sub-services</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column - Selection & Upload */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">1. Select Target</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 text-sm font-medium mb-2">Category</label>
                <select 
                  value={selectedCategory} 
                  onChange={handleCategoryChange}
                  className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none"
                >
                  <option value="">Select a category...</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 text-sm font-medium mb-2">Sub Service (Activity)</label>
                <select 
                  value={selectedActivityId} 
                  onChange={handleActivityChange}
                  disabled={!selectedCategory}
                  className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none disabled:opacity-50"
                >
                  <option value="">Select a sub-service...</option>
                  {filteredActivities.map(act => (
                    <option key={act.id} value={act.id}>{act.title}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className={`bg-[#111827] border border-slate-800 rounded-xl p-6 transition-opacity ${selectedActivityId ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
            <h2 className="text-lg font-bold text-white mb-4">2. Upload Images</h2>
            
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-700 border-dashed rounded-lg cursor-pointer bg-[#1f2937] hover:bg-slate-800 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-sm text-slate-400 font-semibold">Click to browse files</p>
                <p className="text-xs text-slate-500">Multiple images allowed</p>
              </div>
              <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>

            {previews.length > 0 && (
              <div className="mt-4">
                <p className="text-sm text-slate-400 mb-2">{previews.length} files selected:</p>
                <div className="grid grid-cols-3 gap-2 mb-4 max-h-48 overflow-y-auto">
                  {previews.map((src, index) => (
                    <div key={index} className="relative aspect-square rounded-md overflow-hidden bg-slate-800">
                      <img src={src} alt="preview" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => removeFile(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                
                <Button 
                  onClick={handleUploadAndSave} 
                  disabled={uploading}
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3"
                >
                  {uploading ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</>
                  ) : (
                    'Upload & Save to Gallery'
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Existing Gallery */}
        <div className="lg:col-span-2">
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 min-h-[500px]">
            <h2 className="text-lg font-bold text-white mb-4">
              {selectedActivity ? `Current Gallery: ${selectedActivity.title}` : 'Current Gallery'}
            </h2>
            
            {!selectedActivity ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <ImageIcon className="w-12 h-12 mb-3 opacity-20" />
                <p>Select a sub-service to view its gallery</p>
              </div>
            ) : selectedActivity.gallery && selectedActivity.gallery.length > 0 ? (
              <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 ${saving ? 'opacity-50' : ''}`}>
                {selectedActivity.gallery.map((url, index) => (
                  <div key={index} className="group relative aspect-square rounded-lg overflow-hidden bg-slate-800 border border-slate-700">
                    <img 
                      src={url.startsWith('data:') ? url : `${API_URL}${url}`} 
                      alt={`Gallery ${index}`} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button 
                        onClick={() => handleDeleteImage(url)}
                        className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg transform hover:scale-110 transition-transform"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <p>No images in this gallery yet.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
