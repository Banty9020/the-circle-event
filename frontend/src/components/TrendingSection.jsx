import React, { useState, useEffect } from 'react';
import { Star, ArrowRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { BookingModal } from './BookingModal';
import { formatPrice } from '../lib/utils';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const TrendingSection = ({ activities: propActivities }) => {
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [activities, setActivities] = useState(propActivities || []);
  const [loading, setLoading] = useState(true);
  
  // Gallery states
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeGalleryImages, setActiveGalleryImages] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    // Fetch activities from API if not provided via props
    if (!propActivities || propActivities.length === 0) {
      fetchActivities();
    } else {
      setActivities(propActivities);
      setLoading(false);
    }
  }, [propActivities]);

  const fetchActivities = async () => {
    try {
      const response = await fetch(`${API_URL}/api/public/trending`);
      const data = await response.json();
      if (data.success) {
        setActivities(data.data);
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenGallery = (images) => {
    if (images && images.length > 0) {
      setActiveGalleryImages(images);
      setGalleryOpen(true);
    }
  };

  // Variables not needed if we show all with slider
  // const visibleActivities = activities.slice(0, 6);
  // const hasMoreActivities = activities.length > 6;

  return (
    <>
      <section id="services" className="bg-slate-950 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-12">
            NEW & TRENDING ACTIVITIES
          </h2>

          {loading ? (
            <div className="text-center text-white py-12">
              <div className="inline-block w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4">Loading activities...</p>
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center text-slate-400 py-12">
              <p>No activities available at the moment.</p>
            </div>
          ) : (
            <>
              {activities.length > 3 ? (
                <div className="overflow-hidden w-full relative group py-4 -mx-4 px-4">
                  {/* Fading Edges */}
                  <div className="absolute top-0 left-0 h-full w-12 md:w-24 bg-gradient-to-r from-slate-950 to-transparent z-10"></div>
                  <div className="absolute top-0 right-0 h-full w-12 md:w-24 bg-gradient-to-l from-slate-950 to-transparent z-10"></div>
                  
                  {/* Slider Container */}
                  <div className="flex w-max animate-marquee space-x-6 hover:[animation-play-state:paused]">
                    {[...activities, ...activities, ...activities].map((activity, index) => (
                      <div
                        key={`${activity.id}-${index}`}
                        className="w-[300px] md:w-[350px] shrink-0 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-yellow-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-500/20 flex flex-col relative"
                      >
                        <div 
                          className="relative h-64 overflow-hidden cursor-pointer"
                          onClick={() => handleOpenGallery(activity.gallery || [activity.image])}
                        >
                          <img
                            src={activity.image}
                            alt={activity.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          
                          {/* Price Badge */}
                          <div className="absolute top-4 right-4 bg-yellow-500 text-slate-900 font-bold px-4 py-2 rounded-full text-sm shadow-lg z-10">
                            {formatPrice(activity.price)}
                          </div>
                        </div>

                        <div className="p-6 flex flex-col flex-grow">
                          <h3 className="text-2xl font-bold text-white mb-3">
                            {activity.title}
                          </h3>
                          <p className="text-slate-400 mb-4 flex-grow text-sm">
                            {activity.description}
                          </p>

                          {/* Rating */}
                          <div className="flex items-center space-x-2 mb-6">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < Math.floor(activity.rating || 4)
                                      ? 'text-yellow-500 fill-yellow-500'
                                      : 'text-slate-600'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-slate-400">
                              {activity.rating || '4.5'} ({activity.reviews || '10+'} reviews)
                            </span>
                          </div>

                          <div className="space-y-3 mt-auto">
                            <Button
                              onClick={() => setSelectedActivity(activity)}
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
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-center">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="group bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-yellow-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-500/20 flex flex-col max-w-[380px] mx-auto w-full"
                    >
                      <div 
                        className="relative h-64 overflow-hidden cursor-pointer"
                        onClick={() => handleOpenGallery(activity.gallery || [activity.image])}
                      >
                        <img
                          src={activity.image}
                          alt={activity.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        
                        {/* Price Badge */}
                        <div className="absolute top-4 right-4 bg-yellow-500 text-slate-900 font-bold px-4 py-2 rounded-full text-sm shadow-lg z-10">
                          {formatPrice(activity.price)}
                        </div>
                      </div>

                      <div className="p-6 flex flex-col flex-grow">
                        <h3 className="text-2xl font-bold text-white mb-3">
                          {activity.title}
                        </h3>
                        <p className="text-slate-400 mb-4 flex-grow text-sm">
                          {activity.description}
                        </p>

                        {/* Rating */}
                        <div className="flex items-center space-x-2 mb-6">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < Math.floor(activity.rating || 4)
                                    ? 'text-yellow-500 fill-yellow-500'
                                    : 'text-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-slate-400">
                            {activity.rating || '4.5'} ({activity.reviews || '10+'} reviews)
                          </span>
                        </div>

                        <div className="space-y-3 mt-auto">
                          <Button
                            onClick={() => setSelectedActivity(activity)}
                            className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 rounded-full transition-all duration-300"
                          >
                            Book Now
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <BookingModal
        activity={selectedActivity}
        isOpen={!!selectedActivity}
        onClose={() => setSelectedActivity(null)}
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
