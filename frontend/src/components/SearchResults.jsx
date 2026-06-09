import React, { useState } from 'react';
import { X, Search as SearchIcon, Star, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BookingModal } from './BookingModal';
import { formatPrice } from '../lib/utils';

export const SearchResults = ({ results, searchQuery, onClose, isLoading }) => {
  const [selectedActivity, setSelectedActivity] = useState(null);
  const navigate = useNavigate();

  if (!results) return null;

  const { activities = [], categories = [], artists = [], total = 0 } = results.data || {};
  const hasResults = total > 0;

  return (
    <>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={onClose}>
        <div 
          className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-4xl max-h-[80vh] overflow-y-auto bg-slate-900 rounded-2xl shadow-2xl border border-slate-800"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-slate-900 border-b border-slate-800 p-6 flex items-center justify-between z-10">
            <div className="flex items-center space-x-3">
              <SearchIcon className="w-6 h-6 text-yellow-500" />
              <div>
                <h2 className="text-xl font-bold text-white">
                  Search Results for "{searchQuery}"
                </h2>
                <p className="text-sm text-slate-400">
                  {isLoading ? 'Searching...' : `Found ${total} result${total !== 1 ? 's' : ''}`}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-slate-400 hover:text-white" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-slate-400">Searching...</p>
              </div>
            ) : !hasResults ? (
              <div className="text-center py-12">
                <SearchIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No results found</h3>
                <p className="text-slate-400">Try searching with different keywords</p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Activities/Services */}
                {activities.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                      <span className="w-2 h-6 bg-yellow-500 rounded mr-3"></span>
                      Services & Activities ({activities.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activities.map((activity) => (
                        <div
                          key={activity.id}
                          className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 hover:border-yellow-500/50 transition-all group"
                        >
                          <div className="flex">
                            <img
                              src={activity.image}
                              alt={activity.title}
                              className="w-32 h-32 object-cover"
                            />
                            <div className="flex-1 p-4">
                              <h4 className="font-semibold text-white mb-1 group-hover:text-yellow-500 transition-colors">
                                {activity.title}
                              </h4>
                              <p className="text-sm text-slate-400 mb-2 line-clamp-2">
                                {activity.description}
                              </p>
                              <div className="flex items-center justify-between">
                                <span className="text-yellow-500 font-bold">{formatPrice(activity.price)}</span>
                                <button
                                  onClick={() => setSelectedActivity(activity)}
                                  className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-slate-900 text-sm font-semibold rounded-lg transition-colors"
                                >
                                  Book Now
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Categories */}
                {categories.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                      <span className="w-2 h-6 bg-blue-500 rounded mr-3"></span>
                      Categories ({categories.length})
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {categories.map((category) => (
                        <button
                          key={category.id}
                          onClick={() => {
                            navigate(`/category/${encodeURIComponent(category.name)}`);
                            onClose();
                          }}
                          className="p-4 bg-slate-800 hover:bg-gradient-to-r hover:from-blue-500 hover:to-blue-600 rounded-xl border border-slate-700 hover:border-blue-500 transition-all text-center group"
                        >
                          <p className="text-white font-semibold text-sm group-hover:text-white">
                            {category.name}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>
        </div>
      </div>

      <BookingModal
        activity={selectedActivity}
        isOpen={!!selectedActivity}
        onClose={() => setSelectedActivity(null)}
      />
    </>
  );
};
