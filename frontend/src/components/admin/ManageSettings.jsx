import React, { useState } from 'react';
import { User, Lock, Save, ShieldAlert } from 'lucide-react';
import { Button } from '../ui/button';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'sonner';

export const ManageSettings = () => {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords don't match!");
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.post(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/admin/auth/change-password`, {
        current_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword
      });
      
      if (response.data.success) {
        toast.success("Password changed successfully!");
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const response = await axios.put(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/admin/auth/profile`, {
        name: profileForm.name,
        email: profileForm.email
      });
      
      if (response.data.success) {
        toast.success("Profile updated successfully!");
        updateProfile(response.data.access_token, response.data.data);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to update profile");
    } finally {
      setProfileLoading(false);
    }
  };

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Admin Settings</h1>
        <p className="text-slate-400 mt-1">Manage your account settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Profile Information */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 shadow-sm h-fit">
          <div className="flex items-center space-x-3 mb-6">
            <User className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Profile Information</h2>
          </div>
          
          <form onSubmit={handleProfileUpdate} className="space-y-6">
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Name</label>
              <input 
                type="text" required
                value={profileForm.name}
                onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Email Address</label>
              <input 
                type="email" required
                value={profileForm.email}
                onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Role</label>
              <input 
                type="text" 
                value={(user?.role || '').toUpperCase()}
                readOnly
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-slate-300 focus:outline-none cursor-not-allowed opacity-80"
              />
            </div>

            <Button 
              type="submit" 
              disabled={profileLoading}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-lg flex items-center justify-center space-x-2 mt-4"
            >
              <Save className="w-5 h-5" />
              <span>{profileLoading ? 'Updating Profile...' : 'Update Profile'}</span>
            </Button>
          </form>
        </div>

        {/* Change Password */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <Lock className="w-5 h-5 text-yellow-500" />
            <h2 className="text-xl font-bold text-white">Change Password</h2>
          </div>
          
          <form onSubmit={handlePasswordChange} className="space-y-5">
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Current Password</label>
              <input 
                type="password" required
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                placeholder="Enter current password"
              />
            </div>
            
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">New Password</label>
              <input 
                type="password" required minLength={8}
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                placeholder="Enter new password (min 8 characters)"
              />
            </div>
            
            <div>
              <label className="block text-slate-400 text-sm font-medium mb-2">Confirm New Password</label>
              <input 
                type="password" required minLength={8}
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                placeholder="Confirm new password"
              />
            </div>
            
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 rounded-lg flex items-center justify-center space-x-2 mt-4"
            >
              <Save className="w-5 h-5" />
              <span>{loading ? 'Changing Password...' : 'Change Password'}</span>
            </Button>
            
            {/* Password Requirements Box */}
            <div className="mt-6 bg-[#1e293b] rounded-lg p-4 border border-slate-700">
              <h4 className="text-slate-300 text-sm font-semibold mb-2 flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-slate-400" />
                <span>Password Requirements:</span>
              </h4>
              <ul className="text-slate-400 text-xs space-y-1 list-disc pl-5">
                <li>Minimum 8 characters</li>
                <li>Mix of letters and numbers recommended</li>
                <li>Avoid common passwords</li>
              </ul>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};
