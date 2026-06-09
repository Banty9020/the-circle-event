import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { EnquiryModal } from './EnquiryModal';
import { useSiteContent } from '../contexts/SiteContentContext';

const heroImages = [
  {
    url: 'https://images.unsplash.com/photo-1612389930565-6975454dc7cc',
    title: 'PHOTOGRAPHY',
    subtitle: 'Capture Your Special Moments'
  },
  {
    url: 'https://images.pexels.com/photos/2788426/pexels-photo-2788426.jpeg',
    title: 'ENTERTAINMENT',
    subtitle: 'Make Your Event Unforgettable'
  },
  {
    url: 'https://images.pexels.com/photos/1616228/pexels-photo-1616228.jpeg',
    title: 'CELEBRATIONS',
    subtitle: 'Create Magical Experiences'
  }
];

export const HeroSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const { content } = useSiteContent();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length);
  };

  return (
    <section id="home" className="relative h-[550px] md:h-[600px] lg:h-[550px] w-full overflow-hidden">
      {/* Slides */}
      {heroImages.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${image.url})` }}
          >
            {/* Gradient Overlay for text readability */}
            <div className="absolute inset-0 bg-black/40" />
          </div>
          
          {/* Content */}
          <div className="relative h-full flex flex-col items-center justify-center text-center px-4 mt-8">
            <div className="animate-fade-in flex flex-col items-center">
              
              {/* Premium Pill */}
              <div className="mb-6 flex items-center space-x-2 bg-white/90 backdrop-blur-sm px-4 py-1.5 rounded-full shadow-lg">
                <Sparkles className="w-4 h-4 text-yellow-600" />
                <span className="text-slate-900 font-bold text-sm tracking-widest uppercase">Premium Events</span>
              </div>

              {/* Title */}
              <h2 className="text-6xl md:text-8xl lg:text-9xl font-extrabold text-white mb-4 tracking-tight drop-shadow-2xl">
                {content?.hero?.title || image.title}
              </h2>
              
              {/* Subtitle */}
              <p className="text-xl md:text-2xl text-white mb-10 drop-shadow-lg font-medium">
                {content?.hero?.subtitle || image.subtitle}
              </p>
              
              {/* Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
                <Button
                  size="lg"
                  onClick={() => document.getElementById('search-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-[#0b1120] hover:bg-[#1e293b] text-white font-bold px-10 py-6 text-lg rounded-full shadow-xl transition-all duration-300 hover:scale-105 border border-slate-700/50"
                >
                  {content?.hero?.buttonText || 'Explore Services'}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setIsEnquiryOpen(true)}
                  className="bg-white/90 hover:bg-white text-slate-900 font-bold px-10 py-6 text-lg rounded-full shadow-xl transition-all duration-300 hover:scale-105 border-0"
                >
                  Enquiry Now
                </Button>
              </div>

            </div>
          </div>
        </div>
      ))}

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-white shadow-xl hover:bg-slate-100 transition-all duration-300 hover:scale-110 group"
      >
        <ChevronLeft className="w-6 h-6 text-slate-900 group-hover:-translate-x-1 transition-transform" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-white shadow-xl hover:bg-slate-100 transition-all duration-300 hover:scale-110 group"
      >
        <ChevronRight className="w-6 h-6 text-slate-900 group-hover:translate-x-1 transition-transform" />
      </button>

      {/* Slider Indicator */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 flex space-x-3">
        {heroImages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              index === currentSlide
                ? 'bg-yellow-500 w-12'
                : 'bg-white/40 w-4 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
      
      <EnquiryModal 
        isOpen={isEnquiryOpen} 
        onClose={() => setIsEnquiryOpen(false)} 
      />
    </section>
  );
};
