import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { BookingModal } from './BookingModal';
import { formatPrice } from '../lib/utils';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const CategoryPage = () => {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    fetchCategoryServices();
  }, [categoryName]);

  const fetchCategoryServices = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/public/activities`);
      const data = await response.json();
      if (data.success) {
        const filtered = data.data.filter(activity =>
          activity.category.toLowerCase() === decodeURIComponent(categoryName).toLowerCase() &&
          !activity.parent_service
        );

        if (filtered.length > 0) {
          setServices(filtered);
          return;
        }
      }
    } catch (error) {
      console.error('Error fetching category services:', error);
    } finally {
      setLoading(false);
    }

    // Fallback Dummy Data if backend fails or returns empty
    const dummyData = [
      {
        id: 'act-1', title: 'Caricature Artist', price: '₹2,999', rating: 4.8, reviews: 156,
        image: 'https://images.unsplash.com/photo-1544208287-6cdac6522cbb',
        description: 'Professional caricature artist for your events', category: 'Creative & Art Activities'
      },
      {
        id: 'act-5', title: 'Tattoo Artist', price: '₹1,499', rating: 4.6, reviews: 92,
        image: 'https://images.pexels.com/photos/4649282/pexels-photo-4649282.jpeg',
        description: 'Temporary and permanent tattoo services', category: 'Creative & Art Activities'
      },
      {
        id: 'act-9', title: 'Calligraphy Artist', price: '₹1,999', rating: 4.9, reviews: 120,
        image: 'https://images.unsplash.com/photo-1563824240-58c0b5c928ed',
        description: 'Beautiful hand-lettering and calligraphy for invitations and decor', category: 'Creative & Art Activities'
      },
      {
        id: 'act-10', title: 'Balloon Sculpture', price: '₹999', rating: 4.7, reviews: 85,
        image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d',
        description: 'Amazing balloon twisting art for kids', category: 'Creative & Art Activities'
      },
      {
        id: 'act-11', title: 'Wire Art', price: '₹1,299', rating: 4.5, reviews: 45,
        image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f',
        description: 'Custom wire name sculptures on the spot', category: 'Creative & Art Activities'
      },
      {
        id: 'act-12', title: 'Canvas Painting', price: '₹3,499', rating: 4.9, reviews: 200,
        image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b',
        description: 'Live painting sessions and guided canvas art', category: 'Creative & Art Activities'
      }
    ];

    const fallbackFiltered = dummyData.filter(activity =>
      activity.category.toLowerCase() === decodeURIComponent(categoryName).toLowerCase()
    );

    // If not "Creative & Art", just show generic dummy data
    setServices(fallbackFiltered.length > 0 ? fallbackFiltered : dummyData);
  };

  const handleBookNow = (service) => {
    // For Creative & Art Activities, always navigate to detail page directly
    if (isCreativeArtCategory) {
      navigate(`/service/${service.id}`);
    } else {
      // For other categories, open booking modal directly
      setSelectedService(service);
    }
  };

  // Check if this is Creative & Art Activities category
  const isCreativeArtCategory = decodeURIComponent(categoryName).toLowerCase().includes('creative') &&
    decodeURIComponent(categoryName).toLowerCase().includes('art');

  return (
    <>
      <div className="min-h-screen bg-slate-950 pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Back Button */ }
          <button
            onClick={ () => navigate('/') }
            className="flex items-center space-x-2 text-slate-300 hover:text-yellow-500 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </button>

          {/* Category Header */ }
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              { decodeURIComponent(categoryName).toUpperCase() }
            </h1>
            <p className="text-slate-400 text-lg">
              { isCreativeArtCategory
                ? 'Select a creative category for your event'
                : 'Explore our curated selection of services'
              }
            </p>
          </div>

          {/* Services Display */ }
          { loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-slate-400">Loading Sub-categories ...</p>
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-slate-400 text-lg">
                No Sub-categories found in this category yet.
              </p>
              <p className="text-slate-500 mt-2">Check back soon for new additions!</p>
            </div>
          ) : isCreativeArtCategory ? (
            /* Image Card Layout for Creative & Art Activities */
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                { services.map((service) => (
                  <div
                    key={ service.id }
                    onClick={ () => handleBookNow(service) }
                    className="group relative bg-slate-900 rounded-2xl overflow-hidden border-2 border-slate-800 hover:border-yellow-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/30 hover:-translate-y-2 cursor-pointer"
                  >
                    {/* Service Image */ }
                    <div className="relative h-72 overflow-hidden">
                      <img
                        src={ service.image }
                        alt={ service.title }
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {/* Gradient Overlay */ }
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/70 to-transparent" />

                      {/* Service Name Overlay */ }
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-yellow-500 transition-colors">
                          { service.title }
                        </h3>
                        { service.description && (
                          <p className="text-slate-300 text-sm line-clamp-2">
                            { service.description }
                          </p>
                        ) }
                      </div>

                      {/* Hover Overlay */ }
                      <div className="absolute inset-0 bg-yellow-500/0 group-hover:bg-yellow-500/10 transition-all duration-300" />
                    </div>

                    {/* Hover Shine Effect */ }
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                    </div>
                  </div>
                )) }
              </div>

              {/* Info Section */ }
              <div className="mt-12 text-center">
                <p className="text-slate-400 text-sm">
                  Click on any category to view types and book instantly
                </p>
              </div>
            </div>
          ) : (
            /* Card Layout for Other Categories */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              { services.map((service) => (
                <div
                  key={ service.id }
                  className="group bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-yellow-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-500/20 hover:-translate-y-2"
                >
                  {/* Service Image */ }
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={ service.image }
                      alt={ service.title }
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />

                    {/* Price Badge */ }
                    <div className="absolute top-4 right-4 bg-yellow-500 text-slate-900 font-bold px-4 py-2 rounded-full text-sm shadow-lg">
                      { formatPrice(service.price) }
                    </div>
                  </div>

                  {/* Service Details */ }
                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-white mb-3">
                      { service.title }
                    </h3>

                    <p className="text-slate-400 mb-4 line-clamp-2">
                      { service.description }
                    </p>

                    {/* Rating */ }
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="flex items-center">
                        { [...Array(5)].map((_, i) => (
                          <Star
                            key={ i }
                            className={ `w-4 h-4 ${i < Math.floor(service.rating)
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-slate-600'
                              }` }
                          />
                        )) }
                      </div>
                      <span className="text-sm text-slate-400">
                        { service.rating } ({ service.reviews } reviews)
                      </span>
                    </div>

                    {/* Book Now Button */ }
                    <Button
                      onClick={ () => handleBookNow(service) }
                      className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/50"
                    >
                      Book Now
                    </Button>
                  </div>
                </div>
              )) }
            </div>
          ) }
        </div>
      </div>

      {/* Booking Modal */ }
      <BookingModal
        activity={ selectedService }
        isOpen={ !!selectedService }
        onClose={ () => setSelectedService(null) }
      />
    </>
  );
};
