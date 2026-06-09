import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Phone, Mail, Calendar, Clock, MapPin, X, Trash2, ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import { formatPrice } from '../../lib/utils';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

export const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/admin/bookings`);
      if (response.data.success) {
        setBookings(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`${API_URL}/api/admin/bookings/${id}`, { status: newStatus });
      fetchBookings();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const deleteBooking = async (id) => {
    if (window.confirm('Are you sure you want to delete this booking completely?')) {
      // NOTE: backend delete endpoint isn't written yet, but we can call it if added. 
      // Assuming a DELETE /api/admin/bookings/:id
      try {
        await axios.delete(`${API_URL}/api/admin/bookings/${id}`);
        fetchBookings();
      } catch (error) {
        console.error('Error deleting booking:', error);
        alert('Failed to delete booking');
      }
    }
  };

  const filteredBookings = bookings.filter(b => {
    const statusMatch = statusFilter === 'All' || (b.status || 'Pending') === statusFilter;
    const catMatch = categoryFilter === 'All Categories' || b.category === categoryFilter;
    return statusMatch && catMatch;
  });

  const categories = ['All Categories', ...new Set(bookings.map(b => b.category).filter(Boolean))];

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Bookings Management</h1>
        <p className="text-slate-400 mt-1">Total: {bookings.length} | Filtered: {filteredBookings.length}</p>
      </div>

      <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl flex flex-wrap gap-4 items-center mb-8">
        <div className="flex items-center space-x-2">
          <span className="text-slate-400 text-sm">Status:</span>
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#1e293b] border border-slate-700 text-white text-sm rounded-lg px-3 py-2 outline-none focus:border-yellow-500"
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-slate-400 text-sm">Category:</span>
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#1e293b] border border-slate-700 text-white text-sm rounded-lg px-3 py-2 outline-none focus:border-yellow-500"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-white">Loading bookings...</div>
      ) : (
        <div className="space-y-6">
          {filteredBookings.map((booking) => {
            const status = booking.status || 'Pending';
            const isConfirmed = status === 'Confirmed';
            
            return (
              <div key={booking.id} className="bg-[#0b1120] border border-slate-800 rounded-xl p-6 shadow-sm relative">
                
                {/* Top Action Buttons */}
                <div className="absolute top-6 right-6 flex space-x-2">
                  <button 
                    onClick={() => updateStatus(booking.id, 'Cancelled')}
                    className="w-8 h-8 rounded bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500/20 transition-colors"
                    title="Cancel Booking"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => deleteBooking(booking.id)}
                    className="w-8 h-8 rounded bg-slate-800 text-red-500 flex items-center justify-center hover:bg-slate-700 transition-colors border border-slate-700"
                    title="Delete Booking"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Path */}
                <div className="flex items-center text-sm mb-4 text-slate-400 flex-wrap">
                  <span>{booking.category || 'No Category'}</span>
                  {booking.service && (
                    <>
                      <ArrowRight className="w-3 h-3 mx-2 text-yellow-500" />
                      <span className="text-yellow-500">{booking.service}</span>
                    </>
                  )}
                  {booking.activity_type && (
                    <>
                      <ArrowRight className="w-3 h-3 mx-2 text-slate-500" />
                      <span className="text-white font-medium">{booking.activity_type}</span>
                    </>
                  )}
                  {(!booking.service && !booking.activity_type) && (
                    <>
                      <ArrowRight className="w-3 h-3 mx-2 text-yellow-500" />
                      <span className="text-white font-medium">{booking.activity}</span>
                    </>
                  )}
                </div>

                {/* Price and Status */}
                <div className="mb-6">
                  <div className="text-2xl font-bold text-yellow-500 mb-2">
                    {formatPrice(booking.price) || '₹ -'}
                  </div>
                  <div className="flex space-x-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      status === 'Confirmed' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                      status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 
                      status === 'Cancelled' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                      'bg-blue-500/10 text-blue-400 border-blue-500/20'
                    }`}>
                      {status}
                    </span>
                    
                    {/* Action buttons to change status quickly */}
                    {status === 'Pending' && (
                      <button 
                        onClick={() => updateStatus(booking.id, 'Confirmed')}
                        className="text-xs text-green-400 hover:text-green-300 underline"
                      >
                        Mark Confirmed
                      </button>
                    )}
                  </div>
                </div>

                {/* 3 Columns details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  {/* User Info */}
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 text-slate-300 text-sm">
                      <User className="w-4 h-4 text-slate-500 mt-0.5" />
                      <span>{booking.name}</span>
                    </div>
                    <div className="flex items-start space-x-3 text-slate-300 text-sm">
                      <Phone className="w-4 h-4 text-slate-500 mt-0.5" />
                      <span>{booking.phone}</span>
                    </div>
                    <div className="flex items-start space-x-3 text-slate-300 text-sm">
                      <Mail className="w-4 h-4 text-slate-500 mt-0.5" />
                      <span className="break-all">{booking.email || 'N/A'}</span>
                    </div>
                  </div>

                  {/* Date Info */}
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 text-slate-300 text-sm">
                      <Calendar className="w-4 h-4 text-slate-500 mt-0.5" />
                      <span>{booking.date} {booking.time ? `at ${booking.time}` : ''}</span>
                    </div>
                    <div className="flex items-start space-x-3 text-slate-300 text-sm">
                      <Clock className="w-4 h-4 text-slate-500 mt-0.5" />
                      <span>Duration: {booking.duration || 'N/A'}</span>
                    </div>
                    <div className="flex items-start space-x-3 text-slate-500 text-xs mt-2">
                      <Clock className="w-3 h-3 mt-0.5" />
                      <span>Booked: {new Date(booking.created_at || Date.now()).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Location Info */}
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 text-slate-300 text-sm">
                      <MapPin className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                      <span className="leading-snug">{booking.address || 'No address provided'}</span>
                    </div>
                    {booking.location_link && (
                      <div className="flex items-start space-x-3 pl-7 text-sm">
                        <a href={booking.location_link} target="_blank" rel="noopener noreferrer" className="text-yellow-500 hover:underline flex items-center space-x-1">
                          <span>View Location</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Message */}
                {booking.message && (
                  <div className="pt-4 border-t border-slate-800 text-sm">
                    <span className="text-slate-400 font-medium">Message: </span>
                    <span className="text-slate-300">{booking.message}</span>
                  </div>
                )}
              </div>
            );
          })}
          
          {filteredBookings.length === 0 && (
            <div className="py-12 text-center text-slate-500 bg-[#111827] rounded-xl border border-slate-800">
              No bookings found.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
