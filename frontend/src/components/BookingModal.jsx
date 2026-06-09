import React, { useState } from 'react';
import { X, Calendar, Clock, User, Phone, Mail, MapPin, Link2, Timer, Star, CheckCircle } from 'lucide-react';
import axios from 'axios';
import {
  Dialog,
  DialogContent,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner';
import { formatPrice } from '../lib/utils';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const BookingModal = ({ activity, category, service, isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    date: '',
    time: '',
    duration: '',
    address: '',
    locationLink: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Prepare booking data
      const bookingData = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email || null,
        activity: activity?.title || 'Service',
        category: category || activity?.category || null,
        service: service || activity?.parent_service || null,
        activity_type: activity?.parent_service ? activity?.title : null,
        date: formData.date,
        time: formData.time,
        duration: formData.duration || null,
        address: formData.address || null,
        location_link: formData.locationLink || null,
        price: formatPrice(activity?.price),
        message: formData.message || null
      };

      const response = await axios.post(`${BACKEND_URL}/api/bookings`, bookingData);
      
      if (response.data.success) {
        toast.success('Booking Submitted Successfully!', {
          description: response.data.message,
          duration: 5000
        });
        
        setFormData({
          name: '', phone: '', email: '', date: '', time: '', 
          duration: '', address: '', locationLink: '', message: ''
        });
        
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (error) {
      console.error('Booking submission error:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to submit booking. Please try again.';
      toast.error('Booking Failed', { description: errorMessage, duration: 5000 });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  if (!activity) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-5xl max-h-[90vh] p-0 overflow-hidden rounded-2xl flex flex-col md:flex-row w-full">
        
        {/* Left Column - Product/Service Details (Flipkart Style) */}
        <div className="w-full md:w-5/12 bg-slate-950 p-8 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col relative">
          
          <div className="flex-grow">
            <div className="w-full aspect-square rounded-2xl overflow-hidden mb-6 border border-slate-800 bg-slate-900 shadow-xl">
              {activity.image ? (
                <img src={activity.image} alt={activity.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600">No Image</div>
              )}
            </div>

            <h2 className="text-3xl font-bold text-white mb-2">{activity.title}</h2>
            <p className="text-yellow-500 text-2xl font-bold mb-4">{formatPrice(activity.price) || 'Price on request'}</p>
            
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              {activity.description || 'Fill out the form to proceed with your booking. We will contact you to confirm the details.'}
            </p>

            <div className="space-y-3">
              <div className="flex items-center text-slate-300 text-sm">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                No advance payment required for booking request
              </div>
              <div className="flex items-center text-slate-300 text-sm">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                Quick confirmation via Call/WhatsApp
              </div>
              <div className="flex items-center text-slate-300 text-sm">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                Best in class professional artists
              </div>
            </div>
          </div>
          
        </div>

        {/* Right Column - Booking Form */}
        <div className="w-full md:w-7/12 p-8 overflow-y-auto max-h-[90vh] bg-slate-900 custom-scrollbar relative">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors bg-slate-800 p-2 rounded-full hover:bg-red-500 z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="mb-8 pr-8">
            <h3 className="text-2xl font-bold text-yellow-500">Booking Details</h3>
            <p className="text-slate-400 mt-1">Please provide your contact and event information</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Name & Phone in 1 Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-300 flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Full Name *</span>
                </Label>
                <Input
                  id="name" name="name" required value={formData.name} onChange={handleChange}
                  placeholder="Enter your name" disabled={isSubmitting}
                  className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500 py-6"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-slate-300 flex items-center space-x-2">
                  <Phone className="w-4 h-4" />
                  <span>Phone Number *</span>
                </Label>
                <Input
                  id="phone" name="phone" type="tel" required value={formData.phone} onChange={handleChange}
                  placeholder="Enter your phone number" disabled={isSubmitting}
                  className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500 py-6"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300 flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span>Email (Optional)</span>
              </Label>
              <Input
                id="email" name="email" type="email" value={formData.email} onChange={handleChange}
                placeholder="Enter your email" disabled={isSubmitting}
                className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500 py-6"
              />
            </div>

            {/* Date, Time, Duration */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-y border-slate-800 py-5 my-5">
              <div className="space-y-2">
                <Label htmlFor="date" className="text-slate-300 flex items-center space-x-2">
                  <Calendar className="w-4 h-4" />
                  <span>Event Date *</span>
                </Label>
                <Input
                  id="date" name="date" type="date" required value={formData.date} onChange={handleChange}
                  disabled={isSubmitting} min={new Date().toISOString().split('T')[0]}
                  className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="time" className="text-slate-300 flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>Time *</span>
                </Label>
                <Input
                  id="time" name="time" type="time" required value={formData.time} onChange={handleChange}
                  disabled={isSubmitting}
                  className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration" className="text-slate-300 flex items-center space-x-2">
                  <Timer className="w-4 h-4" />
                  <span>Duration</span>
                </Label>
                <Input
                  id="duration" name="duration" value={formData.duration} onChange={handleChange}
                  placeholder="e.g. 2 hours" disabled={isSubmitting}
                  className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500 placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address" className="text-slate-300 flex items-center space-x-2">
                <MapPin className="w-4 h-4" />
                <span>Full Address</span>
              </Label>
              <textarea
                id="address" name="address" value={formData.address} onChange={handleChange}
                placeholder="Enter complete address (House/Building, Area, City, State, Pincode)"
                rows={2} disabled={isSubmitting}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none resize-none"
              />
            </div>

            {/* Location Link */}
            <div className="space-y-2">
              <Label htmlFor="locationLink" className="text-slate-300 flex items-center space-x-2">
                <Link2 className="w-4 h-4" />
                <span>Location Link (Google Maps)</span>
              </Label>
              <Input
                id="locationLink" name="locationLink" type="url" value={formData.locationLink} onChange={handleChange}
                placeholder="Paste Google Maps location link" disabled={isSubmitting}
                className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500 py-6 placeholder:text-slate-600"
              />
            </div>

            {/* Additional Details */}
            <div className="space-y-2">
              <Label htmlFor="message" className="text-slate-300">
                Additional Details (Optional)
              </Label>
              <textarea
                id="message" name="message" value={formData.message} onChange={handleChange}
                placeholder="Any special requirements?"
                rows={2} disabled={isSubmitting}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none resize-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-6 mt-6">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold py-6 rounded-xl text-lg shadow-[0_0_20px_rgba(234,179,8,0.2)] hover:shadow-[0_0_25px_rgba(234,179,8,0.4)] transition-all"
              >
                {isSubmitting ? 'Submitting Request...' : 'Confirm Booking Request'}
              </Button>
              <p className="text-center text-slate-500 text-xs mt-4">
                By submitting this request, you agree to receive calls or messages regarding this booking.
              </p>
            </div>

          </form>
        </div>

      </DialogContent>
    </Dialog>
  );
};
