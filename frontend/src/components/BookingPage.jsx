import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

const bookingOptions = [
  {
    category: 'Tattoo',
    subcategories: ['Face Tattoo', 'Hand Tattoo', 'Body Tattoo'],
    serviceTypes: [
      { label: 'Mini Tattoo', price: '₹999' },
      { label: 'Half Sleeve Tattoo', price: '₹1,999' },
      { label: 'Full Sleeve Tattoo', price: '₹3,499' }
    ]
  },
  {
    category: 'Mehndi',
    subcategories: ['Bridal Mehndi', 'Party Mehndi', 'Kids Mehndi'],
    serviceTypes: [
      { label: 'Arabic Mehndi', price: '₹1,499' },
      { label: 'Indian Mehndi', price: '₹1,999' },
      { label: 'Glitter Mehndi', price: '₹1,299' }
    ]
  },
  {
    category: 'Caricature',
    subcategories: ['Live Caricature', 'Digital Caricature', 'Couple Portrait'],
    serviceTypes: [
      { label: 'Single Portrait', price: '₹1,499' },
      { label: 'Couple Portrait', price: '₹2,499' },
      { label: 'Family Portrait', price: '₹3,999' }
    ]
  },
  {
    category: 'Photography',
    subcategories: ['Event Photography', 'Portrait Photography', 'Product Photography'],
    serviceTypes: [
      { label: 'Basic Package', price: '₹4,999' },
      { label: 'Premium Package', price: '₹7,999' },
      { label: 'Full Day Coverage', price: '₹12,999' }
    ]
  },
  {
    category: 'Magician',
    subcategories: ['Close-Up Magic', 'Stage Magic', 'Kids Magic'],
    serviceTypes: [
      { label: '30 min Show', price: '₹4,999' },
      { label: '45 min Show', price: '₹6,499' },
      { label: '1 Hour Show', price: '₹8,999' }
    ]
  }
];

export const BookingPage = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [selectedServiceType, setSelectedServiceType] = useState('');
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

  const selectedCategoryData = useMemo(
    () => bookingOptions.find((option) => option.category === selectedCategory),
    [selectedCategory]
  );

  const serviceTypes = useMemo(
    () => selectedCategoryData?.serviceTypes || [],
    [selectedCategoryData]
  );

  const bookingPrice = useMemo(() => {
    const type = serviceTypes.find((type) => type.label === selectedServiceType);
    return type?.price || 'Price on request';
  }, [serviceTypes, selectedServiceType]);

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
    setSelectedSubcategory('');
    setSelectedServiceType('');
  };

  const handleSubcategoryChange = (event) => {
    setSelectedSubcategory(event.target.value);
    setSelectedServiceType('');
  };

  const handleServiceTypeChange = (event) => {
    setSelectedServiceType(event.target.value);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedCategory || !selectedSubcategory || !selectedServiceType) {
      toast.error('Please select category, subcategory, and service type first.');
      return;
    }

    if (!formData.name || !formData.phone || !formData.date || !formData.time) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      const bookingPayload = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email || null,
        activity: `${selectedCategory} / ${selectedSubcategory} / ${selectedServiceType}`,
        category: selectedCategory,
        service: selectedSubcategory,
        activity_type: selectedServiceType,
        date: formData.date,
        time: formData.time,
        duration: formData.duration || null,
        address: formData.address || null,
        location_link: formData.locationLink || null,
        price: bookingPrice,
        message: formData.message || null
      };

      const response = await axios.post(`${BACKEND_URL}/api/bookings`, bookingPayload);

      if (response.data?.success) {
        toast.success('Booking request sent successfully!', {
          description: response.data.message,
          duration: 5000
        });

        setSelectedCategory('');
        setSelectedSubcategory('');
        setSelectedServiceType('');
        setFormData({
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
      } else {
        throw new Error(response.data?.message || 'Booking failed');
      }
    } catch (error) {
      console.error('Booking submission error', error);
      toast.error('Unable to submit booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen bg-slate-950 text-white pt-28 pb-20">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-yellow-400">Book Now</p>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-2">Book Your Service</h1>
            <p className="max-w-2xl text-slate-400">
              Select category, subcategory, and service type. Fill in your event details and send the booking request directly to admin.
            </p>
          </div>
          <Button
            variant="outline"
            className="text-white border-slate-600 hover:border-yellow-500 hover:text-yellow-400"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-8">
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl shadow-black/20">
              <h2 className="text-2xl font-semibold text-white mb-6">Select Service</h2>

              <div className="grid gap-6">
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-slate-300">Category *</Label>
                  <select
                    id="category"
                    value={selectedCategory}
                    onChange={handleCategoryChange}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:border-yellow-500 focus:outline-none"
                  >
                    <option value="">Choose category</option>
                    {bookingOptions.map((option) => (
                      <option key={option.category} value={option.category}>
                        {option.category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subcategory" className="text-slate-300">Subcategory *</Label>
                  <select
                    id="subcategory"
                    value={selectedSubcategory}
                    onChange={handleSubcategoryChange}
                    disabled={!selectedCategory}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:border-yellow-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">Choose subcategory</option>
                    {selectedCategoryData?.subcategories.map((subcategory) => (
                      <option key={subcategory} value={subcategory}>
                        {subcategory}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="serviceType" className="text-slate-300">Service Type *</Label>
                  <select
                    id="serviceType"
                    value={selectedServiceType}
                    onChange={handleServiceTypeChange}
                    disabled={!selectedSubcategory}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:border-yellow-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">Choose service type</option>
                    {serviceTypes.map((type) => (
                      <option key={type.label} value={type.label}>
                        {type.label} ({type.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-slate-200">
                  <p className="font-semibold text-white">Selected price</p>
                  <p className="text-xl mt-2">{bookingPrice}</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl shadow-black/20">
              <h2 className="text-2xl font-semibold text-white mb-6">Your Details</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-slate-300">Full Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="bg-slate-950 border-slate-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-slate-300">Phone Number *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your contact number"
                      className="bg-slate-950 border-slate-700 text-white"
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-slate-300">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      className="bg-slate-950 border-slate-700 text-white"
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="date" className="text-slate-300">Event Date *</Label>
                      <Input
                        id="date"
                        name="date"
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={formData.date}
                        onChange={handleChange}
                        className="bg-slate-950 border-slate-700 text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time" className="text-slate-300">Event Time *</Label>
                      <Input
                        id="time"
                        name="time"
                        type="time"
                        required
                        value={formData.time}
                        onChange={handleChange}
                        className="bg-slate-950 border-slate-700 text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration" className="text-slate-300">Duration</Label>
                  <Input
                    id="duration"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g. 2 hours, 4 hours, full day"
                    className="bg-slate-950 border-slate-700 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-slate-300">Address</Label>
                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Provide full event address"
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:border-yellow-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="locationLink" className="text-slate-300">Location Link</Label>
                  <Input
                    id="locationLink"
                    name="locationLink"
                    type="url"
                    value={formData.locationLink}
                    onChange={handleChange}
                    placeholder="Google Maps or location link"
                    className="bg-slate-950 border-slate-700 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-slate-300">Additional Details</Label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Share any special requirements or notes"
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:border-yellow-500 focus:outline-none"
                  />
                </div>

                <Button type="submit" className="w-full bg-yellow-500 text-slate-950 hover:bg-yellow-600" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending booking...' : 'Submit Booking'}
                </Button>
              </form>
            </div>
          </div>

          <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl shadow-black/20">
            <h2 className="text-2xl font-semibold text-white mb-4">Booking Summary</h2>
            <div className="space-y-4 text-slate-300">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Category</p>
                <p className="mt-2 text-lg text-white">{selectedCategory || 'Choose category'}</p>
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Subcategory</p>
                <p className="mt-2 text-lg text-white">{selectedSubcategory || 'Choose subcategory'}</p>
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Service Type</p>
                <p className="mt-2 text-lg text-white">{selectedServiceType || 'Choose service type'}</p>
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Estimated Price</p>
                <p className="mt-2 text-lg text-yellow-400">{bookingPrice}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
