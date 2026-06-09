import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Users, Calendar, FolderOpen, TrendingUp, Activity, ArrowRight } from 'lucide-react';
import axios from 'axios';
import { format, isBefore, addDays, startOfDay, differenceInDays } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const DashboardOverview = () => {
  const [stats, setStats] = useState(null);
  const [allBookings, setAllBookings] = useState([]);
  const [bookingsCount, setBookingsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showTotal, setShowTotal] = useState(true);
  const [showConfirmed, setShowConfirmed] = useState(true);
  const [showCanceled, setShowCanceled] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
    fetchBookingsCount();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_URL}/api/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookingsCount = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(`${API_URL}/api/admin/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setAllBookings(response.data.data || []);
        setBookingsCount(response.data.data.length || 0);
      }
    } catch (err) {
      console.error('Error fetching bookings count:', err);
    }
  };

  const handleBookingsClick = () => {
    navigate('/admin/dashboard/bookings');
  };

  const statCards = [
    { label: 'Total Activities', value: stats?.total_activities || 0, icon: Package, color: 'blue', clickable: false },
    { label: 'Total Artists', value: stats?.total_artists || 0, icon: Users, color: 'purple', clickable: false },
    { 
      label: 'Total Bookings', 
      value: bookingsCount, 
      icon: Calendar, 
      color: 'green', 
      clickable: true,
      onClick: handleBookingsClick,
      description: 'Click to view all bookings'
    },
    { label: 'Pending Bookings', value: stats?.pending_bookings || 0, icon: Activity, color: 'yellow', clickable: false },
    { label: 'Total Categories', value: stats?.total_categories || 0, icon: FolderOpen, color: 'pink', clickable: false },
  ];

  // Process data for the stock-market style cumulative chart
  const getChartData = () => {
    let startDate, endDate;
    let sorted = [];
    
    if (!allBookings || allBookings.length === 0) {
      endDate = startOfDay(new Date());
      startDate = addDays(endDate, -7);
    } else {
      sorted = [...allBookings].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      startDate = startOfDay(new Date(sorted[0].created_at));
      endDate = startOfDay(new Date());
    }
    
    // If it's the exact same day, add at least 7 days padding so the chart looks nice
    const daysDiff = differenceInDays(endDate, startDate);
    const chartStartDate = daysDiff < 7 ? addDays(endDate, -7) : startDate;
    
    const data = [];
    let currentDate = chartStartDate;
    let cumulativeTotal = 0;
    let cumulativeConfirmed = 0;
    let cumulativeCanceled = 0;
    
    // Calculate cumulative up to chartStartDate (in case chartStartDate is modified)
    if (sorted.length > 0) {
      const pastBookings = sorted.filter(b => isBefore(new Date(b.created_at), chartStartDate));
      cumulativeTotal = pastBookings.length;
      cumulativeConfirmed = pastBookings.filter(b => b.status === 'confirmed').length;
      cumulativeCanceled = pastBookings.filter(b => b.status === 'cancelled' || b.status === 'canceled').length;
    }

    while (currentDate <= endDate) {
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      
      const todaysBookings = sorted.length > 0 
        ? sorted.filter(b => format(new Date(b.created_at), 'yyyy-MM-dd') === dateStr)
        : [];
        
      cumulativeTotal += todaysBookings.length;
      cumulativeConfirmed += todaysBookings.filter(b => b.status === 'confirmed').length;
      cumulativeCanceled += todaysBookings.filter(b => b.status === 'cancelled' || b.status === 'canceled').length;
      
      data.push({
        date: format(currentDate, 'MMM dd'),
        total: cumulativeTotal,
        confirmed: cumulativeConfirmed,
        canceled: cumulativeCanceled
      });
      
      currentDate = addDays(currentDate, 1);
    }
    
    return data;
  };
  
  const chartData = getChartData();

  if (loading) {
    return <div className="text-white">Loading statistics...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-slate-400 mt-2">Manage your event booking platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'from-blue-500 to-blue-600',
            purple: 'from-purple-500 to-purple-600',
            green: 'from-green-500 to-green-600',
            yellow: 'from-yellow-500 to-yellow-600',
            pink: 'from-pink-500 to-pink-600',
          };

          const CardContent = (
            <>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-slate-400 text-sm mb-2">{stat.label}</p>
                  <p className="text-4xl font-bold text-white mb-1">{stat.value}</p>
                  {stat.clickable && (
                    <div className="flex items-center space-x-1 text-green-400 text-sm mt-2 group-hover:text-green-300 transition-colors">
                      <span>{stat.description}</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <div className={`p-3 rounded-lg bg-gradient-to-br ${colorClasses[stat.color]} ${stat.clickable ? 'group-hover:scale-110 transition-transform' : ''}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </>
          );

          if (stat.clickable) {
            return (
              <button
                key={index}
                onClick={stat.onClick}
                className="group bg-slate-900 rounded-xl p-6 border-2 border-slate-800 hover:border-green-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20 hover:-translate-y-1 text-left w-full"
              >
                {CardContent}
              </button>
            );
          }

          return (
            <div
              key={index}
              className="bg-slate-900 rounded-xl p-6 border border-slate-800 hover:border-slate-700 transition-all duration-300"
            >
              {CardContent}
            </div>
          );
        })}
      </div>

      {/* Analytics Chart */}
      {chartData.length > 0 && (
        <div className="mt-8 bg-slate-900 rounded-xl p-6 border border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">Booking Growth</h2>
              <p className="text-slate-400 text-sm mt-1">All-time cumulative bookings timeline</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setShowTotal(!showTotal)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${showTotal ? 'bg-blue-500/10 text-blue-500 border-blue-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
              >
                <div className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${showTotal ? 'bg-blue-500' : 'bg-slate-500'}`}></div>
                  Total ({chartData[chartData.length - 1].total})
                </div>
              </button>
              <button 
                onClick={() => setShowConfirmed(!showConfirmed)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${showConfirmed ? 'bg-green-500/10 text-green-500 border-green-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
              >
                <div className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${showConfirmed ? 'bg-green-500' : 'bg-slate-500'}`}></div>
                  Confirmed ({chartData[chartData.length - 1].confirmed})
                </div>
              </button>
              <button 
                onClick={() => setShowCanceled(!showCanceled)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${showCanceled ? 'bg-red-500/10 text-red-500 border-red-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
              >
                <div className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${showCanceled ? 'bg-red-500' : 'bg-slate-500'}`}></div>
                  Canceled ({chartData[chartData.length - 1].canceled})
                </div>
              </button>
            </div>
          </div>
          
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorConfirmed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCanceled" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => Math.floor(value)}
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '0.75rem', color: '#fff' }}
                  itemStyle={{ fontWeight: 'bold' }}
                  labelStyle={{ color: '#94a3b8', marginBottom: '0.25rem' }}
                  formatter={(value, name) => {
                    const labels = { total: 'Total Bookings', confirmed: 'Confirmed', canceled: 'Canceled' };
                    return [value, labels[name] || name];
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  name="total"
                  hide={!showTotal}
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorTotal)" 
                  activeDot={{ r: 6, fill: '#3b82f6', stroke: '#0f172a', strokeWidth: 2 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="confirmed" 
                  name="confirmed"
                  hide={!showConfirmed}
                  stroke="#22c55e" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorConfirmed)" 
                  activeDot={{ r: 6, fill: '#22c55e', stroke: '#0f172a', strokeWidth: 2 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="canceled" 
                  name="canceled"
                  hide={!showCanceled}
                  stroke="#ef4444" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorCanceled)" 
                  activeDot={{ r: 6, fill: '#ef4444', stroke: '#0f172a', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-8 bg-slate-900 rounded-xl p-6 border border-slate-800">
        <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={() => navigate('/admin/dashboard/activities')}
            className="px-4 py-3 bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-semibold rounded-lg transition-colors"
          >
            Add New Activity
          </button>
          <button 
            onClick={() => navigate('/admin/dashboard/artists')}
            className="px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors"
          >
            Add New Artist
          </button>
          <button 
            onClick={handleBookingsClick}
            className="px-4 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors"
          >
            View Bookings
          </button>
        </div>
      </div>
    </div>
  );
};