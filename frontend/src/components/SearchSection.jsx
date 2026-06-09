import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Input } from './ui/input';
import { mainCategories, seeAllCategories } from '../data/mock';
import * as LucideIcons from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { SearchResults } from './SearchResults';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const SearchSection = () => {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [mainCats, setMainCats] = useState(mainCategories);
  const [seeAllCats, setSeeAllCats] = useState(seeAllCategories);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length > 0) {
        performSearch(searchQuery);
      } else {
        setShowSearchResults(false);
        setSearchResults(null);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_URL}/api/public/categories`);
      const data = await response.json();
      if (data.success && data.data) {
        setMainCats(Array.isArray(data.data.main) ? data.data.main : mainCategories);
        setSeeAllCats(Array.isArray(data.data.see_all) ? data.data.see_all : seeAllCategories);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const performSearch = async (query) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    try {
      const response = await fetch(`${API_URL}/api/public/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      if (data.success) {
        setSearchResults(data);
        setShowSearchResults(true);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleCategoryClick = (categoryName) => {
    navigate(`/category/${encodeURIComponent(categoryName)}`);
    setShowAllCategories(false);
  };

  const handleSearchClose = () => {
    setShowSearchResults(false);
    setSearchQuery('');
    setSearchResults(null);
  };

  return (
    <>
      <section id="search-section" className="bg-slate-900 py-12 scroll-mt-24">
        <div className="container mx-auto px-4">
          {/* Search Bar */}
          <div className="max-w-2xl w-[60%] md:w-full mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search for services or categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-6 bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-lg"
              />
              {isSearching && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <div className="w-5 h-5 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            <p className="text-sm text-slate-400 mt-2 text-center">
              Search across categories and services only
            </p>
          </div>

          {/* Main Category Buttons */}
          <div className="flex flex-wrap justify-center gap-2 md:gap-3 max-w-6xl mx-auto">
            {(mainCats.length ? mainCats : mainCategories).map((category) => {
              const IconComponent = LucideIcons[category.icon];
              return (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.name)}
                  className="group px-3 py-2 md:px-5 md:py-2.5 rounded-lg font-medium text-xs md:text-sm transition-all duration-300 flex items-center justify-center space-x-1.5 md:space-x-2 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700 hover:border-yellow-500/50 hover:shadow-lg hover:shadow-yellow-500/20 hover:-translate-y-0.5 w-[calc(50%-0.25rem)] sm:w-auto min-w-0 flex-shrink-0"
                >
                  {IconComponent && <IconComponent className="w-3.5 h-3.5 md:w-4 md:h-4 group-hover:text-yellow-500 transition-colors flex-shrink-0" />}
                  <span className="leading-tight text-center">{category.name}</span>
                </button>
              );
            })}

            {/* See All Button */}
            <button
              onClick={() => setShowAllCategories(true)}
              className="group px-3 py-2 md:px-5 md:py-2.5 rounded-lg font-medium text-xs md:text-sm transition-all duration-300 flex items-center justify-center space-x-1.5 md:space-x-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 hover:from-yellow-600 hover:to-yellow-700 shadow-lg shadow-yellow-500/30 hover:shadow-yellow-500/50 hover:-translate-y-0.5 w-[calc(50%-0.25rem)] sm:w-auto min-w-0 flex-shrink-0"
            >
              <span className="leading-tight text-center font-semibold">See All</span>
            </button>
          </div>
        </div>
      </section>

      {/* See All Categories Modal */}
      <Dialog open={showAllCategories} onOpenChange={setShowAllCategories}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-yellow-500">
              All Categories
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Browse all available service categories
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6">
            {((seeAllCats.length ? seeAllCats : seeAllCategories)).map((category) => {
              const IconComponent = LucideIcons[category.icon];
              return (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.name)}
                  className="group px-5 py-4 rounded-xl font-medium transition-all duration-300 flex items-center space-x-3 bg-slate-800 text-slate-300 hover:bg-gradient-to-r hover:from-yellow-500 hover:to-yellow-600 hover:text-slate-900 border border-slate-700 hover:border-yellow-400 hover:shadow-lg hover:shadow-yellow-500/30 hover:-translate-y-1"
                >
                  {IconComponent && (
                    <IconComponent className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  )}
                  <span className="text-sm md:text-base text-left">{category.name}</span>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Search Results Modal */}
      {showSearchResults && (
        <SearchResults
          results={searchResults}
          searchQuery={searchQuery}
          onClose={handleSearchClose}
          isLoading={isSearching}
        />
      )}
    </>
  );
};
