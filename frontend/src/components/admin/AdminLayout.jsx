import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Package, 
  Users, 
  Calendar, 
  FolderTree, 
  FileText, 
  Settings,
  LogOut,
  MessageSquare,
  Shield,
  Image as ImageIcon
} from 'lucide-react';

export const AdminLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Trending', path: '/admin/trending', icon: TrendingUp },
    { name: 'Offers', path: '/admin/offers', icon: Package },
    { name: 'Categories', path: '/admin/categories', icon: FolderTree },
    { name: 'Main Services', path: '/admin/services', icon: Package },
    { name: 'Sub-Services', path: '/admin/sub-services', icon: FolderTree },
    { name: 'Gallery', path: '/admin/gallery', icon: ImageIcon },
    { name: 'Artists', path: '/admin/artists', icon: Users },
    { name: 'Bookings', path: '/admin/bookings', icon: Calendar },
    { name: 'Reviews', path: '/admin/reviews', icon: MessageSquare },
  ];

  if (user?.role === 'owner') {
    navItems.push({ name: 'Content', path: '/admin/content', icon: FileText });
    navItems.push({ name: 'Staff Management', path: '/admin/staff', icon: Shield });
    navItems.push({ name: 'Settings', path: '/admin/settings', icon: Settings });
  }

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col md:flex-row text-slate-300 font-sans">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-[#0b1120] border-r border-slate-800 flex flex-col sticky top-0 h-screen">
        <div className="p-6">
          <h2 className="text-xl font-bold text-yellow-500 tracking-tight">Admin Panel</h2>
          <p className="text-slate-500 text-xs mt-1">The Circle Event</p>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-sm ${
                    isActive
                      ? 'bg-yellow-500 text-slate-900 font-bold'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-yellow-500'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Profile Card */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center space-x-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center text-slate-900 font-bold text-lg">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-sm font-bold truncate">{user?.name || 'Admin'}</p>
              <p className="text-slate-500 text-xs truncate capitalize">{user?.role} Account</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 px-4 py-2 w-full text-left text-red-400 hover:bg-red-400/10 rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-[#0f172a]">
        {/* Top bar */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-end px-8 bg-[#0b1120]">
          <p className="text-sm text-slate-400">Welcome back, <span className="text-white font-bold">{user?.name || 'Admin'}</span></p>
        </header>
        
        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
