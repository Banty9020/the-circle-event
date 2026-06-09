import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { BookingModal } from './BookingModal';
import { formatPrice } from '../lib/utils';
import { Tag } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const OffersSection = () => {
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/public/offers`);
      const data = await response.json();
      if (data.success) {
        setOffers(data.data);
      }
    } catch (error) {
      console.error('Error fetching offers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!loading && offers.length === 0) {
    return null; // Don't show the section if there are no offers
  }

  return (
    <>
      <section id="offers" className="bg-slate-900 py-16 border-y border-slate-800">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center space-x-3 mb-12">
            <Tag className="w-8 h-8 text-pink-500" />
            <h2 className="text-3xl md:text-4xl font-bold text-white text-center">
              EXCLUSIVE OFFERS
            </h2>
          </div>

          {loading ? (
            <div className="text-center text-white py-12">
              <div className="inline-block w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4">Loading offers...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="group bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 hover:border-pink-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-pink-500/20 hover:-translate-y-2 relative"
                >
                  <div className="absolute -right-12 top-6 bg-pink-500 text-slate-900 font-bold px-12 py-1 rotate-45 z-10 text-sm shadow-lg">
                    SPECIAL
                  </div>
                  
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={offer.image}
                      alt={offer.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
                    
                    {/* Price Badge */}
                    <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm border border-slate-700 px-4 py-2 rounded-xl">
                      {offer.price && (
                        <p className="text-slate-400 text-sm line-through mb-0.5">
                          {formatPrice(offer.price)}
                        </p>
                      )}
                      <p className="text-pink-500 font-bold text-xl leading-none">
                        {formatPrice(offer.discount_price)}
                      </p>
                    </div>
                  </div>

                  <div className="p-5">
                    {offer.category && (
                      <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">{offer.category}</p>
                    )}
                    <h3 className="text-xl font-bold text-white mb-6">
                      {offer.title}
                    </h3>

                    <Button
                      onClick={() => setSelectedOffer({
                        ...offer, 
                        // Map offer structure to booking modal expectation
                        activity: offer.title,
                        price: offer.discount_price
                      })}
                      className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-xl py-6 transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/50"
                    >
                      Grab Offer Now
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <BookingModal
        activity={selectedOffer}
        isOpen={!!selectedOffer}
        onClose={() => setSelectedOffer(null)}
      />
    </>
  );
};
