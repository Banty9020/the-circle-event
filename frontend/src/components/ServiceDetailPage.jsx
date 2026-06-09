import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Image as ImageIcon, X } from 'lucide-react';
import { Button } from './ui/button';
import { BookingModal } from './BookingModal';
import { formatPrice } from '../lib/utils';

export const ServiceDetailPage = () => {
  const { serviceTypeId } = useParams();
  const navigate = useNavigate();
  
  const [selectedService, setSelectedService] = useState(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeGalleryImages, setActiveGalleryImages] = useState([]);

  // Dummy data for the parent service
  const parentService = {
    title: 'Caricature Artist',
    description: 'Professional caricature artist for your events',
    rating: 4.8,
    reviews: 156
  };

  // Dummy variations of the service
  const serviceVariations = [
    {
      id: 'var-1',
      title: 'Caricature',
      price: '₹2,500',
      description: 'Full-size professional caricature drawings with detailed features and vibrant colors. Perfect for personal keepsakes or gifts.',
      rating: 4.9,
      reviews: 187,
      image: 'https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg',
      gallery: [
        'https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg',
        'https://images.unsplash.com/photo-1544208287-6cdac6522cbb',
        'https://images.unsplash.com/photo-1603006905003-be475563bc59'
      ]
    },
    {
      id: 'var-2',
      title: 'Mini Caricature',
      price: '₹1,500',
      description: 'Compact caricature drawings perfect for event souvenirs. Quick turnaround time with cute and memorable designs.',
      rating: 4.8,
      reviews: 156,
      image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f',
      gallery: [
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f',
        'https://images.unsplash.com/photo-1565058379802-bbe93b2f703f'
      ]
    },
    {
      id: 'var-3',
      title: 'Mug Caricature',
      price: '₹3,000',
      description: 'Personalized caricature artwork printed on high-quality mugs. A unique and functional gift that lasts forever.',
      rating: 4.9,
      reviews: 203,
      image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d',
      gallery: [
        'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d',
        'https://images.unsplash.com/photo-1544208287-6cdac6522cbb'
      ]
    }
  ];

  const handleBookNow = (service) => {
    setSelectedService(service);
  };

  const handleOpenGallery = (galleryImages) => {
    setActiveGalleryImages(galleryImages || []);
    setGalleryOpen(true);
  };

  return (
    <>
      <div className="min-h-screen bg-slate-950 pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-slate-300 hover:text-yellow-500 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Sub-Categories</span>
          </button>

          {/* Service Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {parentService.title}
            </h1>
            <p className="text-slate-400 text-lg mb-2">
              {parentService.description}
            </p>
            <div className="flex items-center justify-center space-x-2 mt-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.floor(parentService.rating)
                        ? 'text-yellow-500 fill-yellow-500'
                        : 'text-slate-600'
                    }`}
                  />
                ))}
              </div>
              <span className="text-slate-400">
                {parentService.rating} ({parentService.reviews} reviews)
              </span>
            </div>
          </div>

          {/* Grid Section */}
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Select Service Type
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {serviceVariations.map((variation) => (
              <div
                key={variation.id}
                className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-yellow-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-500/20 flex flex-col"
              >
                {/* Image & Price */}
                <div 
                  className="relative h-64 overflow-hidden cursor-pointer"
                  onClick={() => handleOpenGallery(variation.gallery)}
                >
                  <img
                    src={variation.image}
                    alt={variation.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  />
                  
                  
                  {/* Price Badge */}
                  <div className="absolute top-4 right-4 bg-yellow-500 text-slate-900 font-bold px-4 py-2 rounded-full text-sm shadow-lg z-10">
                    {formatPrice(variation.price)}
                  </div>
                </div>

                {/* Details & Actions */}
                <div className="p-6 flex flex-col flex-grow">
                  <h3 className="text-2xl font-bold text-white mb-3">
                    {variation.title}
                  </h3>
                  
                  <p className="text-slate-400 mb-4 flex-grow text-sm">
                    {variation.description}
                  </p>

                  {/* Rating */}
                  <div className="flex items-center space-x-2 mb-6">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.floor(variation.rating)
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-slate-400">
                      {variation.rating} ({variation.reviews} reviews)
                    </span>
                  </div>

                  {/* Buttons */}
                  <div className="space-y-3 mt-auto">
                    <Button
                      onClick={() => handleBookNow(variation)}
                      className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 rounded-full transition-all duration-300"
                    >
                      Book Now
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        activity={selectedService}
        category="Creative & Art Activities"
        service={parentService.title}
        isOpen={!!selectedService}
        onClose={() => setSelectedService(null)}
      />

      {/* Gallery Modal */}
      {galleryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl bg-slate-900 rounded-2xl p-6 border border-slate-800">
            <button
              onClick={() => setGalleryOpen(false)}
              className="absolute -top-12 right-0 text-white hover:text-yellow-500 transition-colors bg-slate-800/50 p-2 rounded-full"
            >
              <X className="w-6 h-6" />
            </button>
            <h3 className="text-2xl font-bold text-white mb-6">Service Gallery</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {activeGalleryImages.map((img, idx) => (
                <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-slate-800">
                  <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover hover:scale-110 transition-transform duration-300" />
                </div>
              ))}
              {activeGalleryImages.length === 0 && (
                <p className="text-slate-400 col-span-full text-center py-10">No images available in this gallery.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
