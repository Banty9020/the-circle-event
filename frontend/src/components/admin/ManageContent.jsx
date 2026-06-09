import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Save, LayoutTemplate, User, Phone } from 'lucide-react';
import { Button } from '../ui/button';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

export const ManageContent = () => {
  const [content, setContent] = useState({
    hero: { title: '', subtitle: '', buttonText: '' },
    about: { 
      founderName: '', 
      experience: '', 
      description: '',
      stats: [
        { value: '', label: '' },
        { value: '', label: '' },
        { value: '', label: '' }
      ]
    },
    contact: { phone: '', email: '', whatsapp: '' },
    footer: { text: '' }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/admin/content`);
      if (response.data.success && response.data.data) {
        setContent({
          hero: { ...content.hero, ...response.data.data.hero },
          about: { ...content.about, ...response.data.data.about },
          contact: { ...content.contact, ...response.data.data.contact },
          footer: { ...content.footer, ...response.data.data.footer },
        });
      }
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${API_URL}/api/admin/content`, content);
      alert('Content saved successfully!');
    } catch (error) {
      console.error('Error saving content:', error);
      alert('Failed to save content');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (section, field, value) => {
    setContent(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleStatChange = (index, field, value) => {
    setContent(prev => {
      const newStats = [...prev.about.stats];
      newStats[index] = { ...newStats[index], [field]: value };
      return {
        ...prev,
        about: {
          ...prev.about,
          stats: newStats
        }
      };
    });
  };

  if (loading) return <div className="text-white">Loading content...</div>;

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Content Management</h1>
          <p className="text-slate-400 mt-1">Manage static website text and information</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold flex items-center space-x-2"
        >
          <Save className="w-5 h-5" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </Button>
      </div>

      <div className="space-y-6">
        {/* Hero Section */}
        <div className="bg-[#111827] rounded-xl border border-slate-800 p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <LayoutTemplate className="w-6 h-6 text-yellow-500" />
            <h2 className="text-xl font-bold text-white">Hero Section</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Title</label>
              <input 
                type="text" 
                value={content.hero.title}
                onChange={(e) => handleChange('hero', 'title', e.target.value)}
                className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors"
                placeholder="e.g. PHOTOGRAPHY"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Subtitle</label>
              <input 
                type="text" 
                value={content.hero.subtitle}
                onChange={(e) => handleChange('hero', 'subtitle', e.target.value)}
                className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors"
                placeholder="e.g. Capture Your Special Moments"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Button Text</label>
              <input 
                type="text" 
                value={content.hero.buttonText}
                onChange={(e) => handleChange('hero', 'buttonText', e.target.value)}
                className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors"
                placeholder="e.g. Explore Services"
              />
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-[#111827] rounded-xl border border-slate-800 p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <User className="w-6 h-6 text-yellow-500" />
            <h2 className="text-xl font-bold text-white">About Section</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Founder Name</label>
              <input 
                type="text" 
                value={content.about.founderName}
                onChange={(e) => handleChange('about', 'founderName', e.target.value)}
                className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Experience (years)</label>
              <input 
                type="text" 
                value={content.about.experience}
                onChange={(e) => handleChange('about', 'experience', e.target.value)}
                className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-400 text-sm font-medium mb-2">Description</label>
            <textarea 
              value={content.about.description}
              onChange={(e) => handleChange('about', 'description', e.target.value)}
              className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors resize-none"
              rows="4"
            ></textarea>
          </div>

          {/* Stats section */}
          <div className="mt-6 border-t border-slate-800 pt-6">
            <h3 className="text-lg font-bold text-slate-300 mb-4">Achievements / Stats</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {content.about.stats?.map((stat, idx) => (
                <div key={idx} className="bg-[#1f2937] p-4 rounded-lg border border-slate-700">
                  <div className="mb-3">
                    <label className="block text-slate-400 text-xs font-medium mb-1">Value (e.g. 500+)</label>
                    <input 
                      type="text" 
                      value={stat.value}
                      onChange={(e) => handleStatChange(idx, 'value', e.target.value)}
                      className="w-full bg-[#111827] border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-yellow-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-medium mb-1">Label (e.g. Happy Clients)</label>
                    <input 
                      type="text" 
                      value={stat.label}
                      onChange={(e) => handleStatChange(idx, 'label', e.target.value)}
                      className="w-full bg-[#111827] border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-yellow-500 outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-[#111827] rounded-xl border border-slate-800 p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <Phone className="w-6 h-6 text-yellow-500" />
            <h2 className="text-xl font-bold text-white">Contact Information</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Phone</label>
              <input 
                type="text" 
                value={content.contact.phone}
                onChange={(e) => handleChange('contact', 'phone', e.target.value)}
                className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Email Address</label>
              <input 
                type="email" 
                value={content.contact.email}
                onChange={(e) => handleChange('contact', 'email', e.target.value)}
                className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">WhatsApp</label>
              <input 
                type="text" 
                value={content.contact.whatsapp}
                onChange={(e) => handleChange('contact', 'whatsapp', e.target.value)}
                className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Footer Section */}
        <div className="bg-[#111827] rounded-xl border border-slate-800 p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <FileText className="w-6 h-6 text-yellow-500" />
            <h2 className="text-xl font-bold text-white">Footer Section</h2>
          </div>
          
          <div>
            <label className="block text-slate-400 text-sm font-medium mb-2">Footer Description</label>
            <textarea 
              value={content.footer.text}
              onChange={(e) => handleChange('footer', 'text', e.target.value)}
              className="w-full bg-[#1f2937] border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-yellow-500 outline-none transition-colors resize-none"
              rows="3"
            ></textarea>
          </div>
        </div>

      </div>
    </div>
  );
};
