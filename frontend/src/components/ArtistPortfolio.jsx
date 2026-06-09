import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Award, Briefcase } from 'lucide-react';
import { artistPortfolios } from '../data/mock';
import { Button } from './ui/button';
import { BookingModal } from './BookingModal';
import { formatPrice } from '../lib/utils';

export const ArtistPortfolio = () => {
  const { artistId } = useParams();
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState(null);

  // Get artist portfolio data
  const portfolio = artistPortfolios[artistId];

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-slate-950 pt-24 pb-16">
        <div className="container mx-auto px-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-slate-300 hover:text-yellow-500 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <div className="text-center py-20">
            <h1 className="text-4xl font-bold text-white mb-4">Artist Not Found</h1>
            <p className="text-slate-400 text-lg">
              The artist portfolio you're looking for doesn't exist.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleBookNow = () => {
    setSelectedService({
      title: `${portfolio.category} - ${portfolio.artistName}`,
      price: portfolio.price,
      rating: portfolio.rating,
      reviews: portfolio.reviews
    });
  };

  return (
    <>
      <div className="min-h-screen bg-slate-950 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-slate-300 hover:text-yellow-500 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>

          {/* Artist Profile Section */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Left: Artist Details */}
            <div className="md:col-span-2 space-y-6">
              {/* Name and Category */}
              <div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
                  {portfolio.artistName}
                </h1>
                <p className="text-xl text-yellow-500 font-semibold">
                  {portfolio.category}
                </p>
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(portfolio.rating)
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-lg font-semibold text-white">
                    {portfolio.rating}
                  </span>
                  <span className="text-slate-400">
                    ({portfolio.reviews} reviews)
                  </span>
                </div>
              </div>

              {/* Bio */}
              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                <h3 className="text-xl font-bold text-white mb-3">About</h3>
                <p className="text-slate-300 leading-relaxed mb-4">
                  {portfolio.bio}
                </p>

                {/* Qualifications and Experience */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div className="flex items-start space-x-3">
                    <Award className="w-5 h-5 text-yellow-500 mt-1" />
                    <div>
                      <p className="text-sm text-slate-400">Qualification</p>
                      <p className="text-white font-medium">{portfolio.qualification}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Briefcase className="w-5 h-5 text-yellow-500 mt-1" />
                    <div>
                      <p className="text-sm text-slate-400">Experience</p>
                      <p className="text-white font-medium">{portfolio.experience}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Specialities */}
              <div>
                <h3 className="text-xl font-bold text-white mb-4">Specialities</h3>
                <div className="flex flex-wrap gap-3">
                  {portfolio.specialities.map((speciality, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-slate-800 text-slate-300 rounded-full text-sm border border-slate-700"
                    >
                      {speciality}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Profile Image and ID */}
            <div className="md:col-span-1">
              <div className="sticky top-24">
                <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
                  {/* Profile Image */}
                  <div className="relative h-80 overflow-hidden">
                    <img
                      src={portfolio.profileImage}
                      alt={portfolio.artistName}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
                  </div>

                  {/* Artist ID and Price */}
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-400">Artist ID</p>
                        <p className="text-xl font-bold text-yellow-500">
                          {portfolio.artistId}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-400">Starting at</p>
                        <p className="text-2xl font-bold text-white">
                          {formatPrice(portfolio.price)}
                        </p>
                      </div>
                    </div>

                    {/* Book Now Button */}
                    <Button
                      onClick={handleBookNow}
                      className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-6 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/50"
                    >
                      Book Now
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Portfolio Gallery */}
          <div>
            <h2 className="text-3xl font-bold text-white mb-8">Portfolio Gallery</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {portfolio.gallery.map((image, index) => (
                <div
                  key={index}
                  className="group relative aspect-square rounded-xl overflow-hidden border border-slate-800 hover:border-yellow-500/50 transition-all duration-300 cursor-pointer"
                >
                  <img
                    src={image}
                    alt={`Portfolio ${index + 1}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors duration-300" />
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Book Now Button (Mobile) */}
          <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800">
            <Button
              onClick={handleBookNow}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-4 rounded-full transition-all duration-300"
            >
              Book Now - {formatPrice(portfolio.price)}
            </Button>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        activity={selectedService}
        isOpen={!!selectedService}
        onClose={() => setSelectedService(null)}
      />
    </>
  );
};
