import React, { useState } from 'react';
import { X, User, Phone, Mail, MessageSquare } from 'lucide-react';
import axios from 'axios';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const EnquiryModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await axios.post(`${BACKEND_URL}/api/public/enquiries`, formData);
      
      if (response.data.success) {
        toast.success('Enquiry Submitted Successfully!', {
          description: response.data.message,
          duration: 5000
        });
        
        setFormData({ name: '', phone: '', email: '', message: '' });
        
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (error) {
      console.error('Enquiry submission error:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to submit enquiry. Please try again.';
      toast.error('Submission Failed', { description: errorMessage, duration: 5000 });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-lg w-full p-6 overflow-hidden rounded-2xl">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-2xl font-bold text-yellow-500">Enquire Now</DialogTitle>
          <DialogDescription className="text-slate-400 mt-1">
            Have a question? Drop us a message and we'll get back to you soon!
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-300 flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Full Name *</span>
              </Label>
              <Input
                id="name" name="name" required value={formData.name} onChange={handleChange}
                placeholder="Enter your name" disabled={isSubmitting}
                className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500"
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
                className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300 flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span>Email (Optional)</span>
              </Label>
              <Input
                id="email" name="email" type="email" value={formData.email} onChange={handleChange}
                placeholder="Enter your email" disabled={isSubmitting}
                className="bg-slate-950 border-slate-800 text-white focus:border-yellow-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message" className="text-slate-300 flex items-center space-x-2">
                <MessageSquare className="w-4 h-4" />
                <span>Your Message *</span>
              </Label>
              <textarea
                id="message" name="message" required value={formData.message} onChange={handleChange}
                placeholder="What are you looking for?"
                rows={4} disabled={isSubmitting}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none resize-none"
              />
            </div>

            <div className="pt-4 mt-6">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold py-6 rounded-xl text-lg shadow-[0_0_20px_rgba(234,179,8,0.2)] hover:shadow-[0_0_25px_rgba(234,179,8,0.4)] transition-all"
              >
                {isSubmitting ? 'Submitting...' : 'Send Enquiry'}
              </Button>
            </div>
          </form>
      </DialogContent>
    </Dialog>
  );
};
