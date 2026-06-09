import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';

export const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { label: 'Home', href: '#home' },
    { label: 'Services', href: '#services' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  const scrollToSection = (href) => {
    if (window.location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const element = document.querySelector(href);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsOpen(false);
  };

  const handleLogoClick = () => {
    scrollToSection('#home');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div 
          onClick={handleLogoClick}
          className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
            <span className="text-slate-900 font-bold text-xl">C</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-white">
            The Circle Event
          </h1>
        </div>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center space-x-6">
          {menuItems.map((item) => (
            <button
              key={item.label}
              onClick={() => scrollToSection(item.href)}
              className="text-slate-300 hover:text-yellow-400 transition-colors font-medium"
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => navigate('/book-now')}
            className="rounded-full bg-yellow-500 px-4 py-2 text-slate-950 font-semibold hover:bg-yellow-600 transition-all duration-300"
          >
            Book Now
          </button>
          
          {/* Temp Admin Button */}
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-500 transition-all duration-300 border border-red-500/50"
            title="Temp Admin"
          >
            <span className="text-sm font-medium">Temp Admin</span>
          </button>
          

        </nav>

        {/* Mobile Menu */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" className="text-white">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent className="bg-slate-900 border-slate-800">
            <SheetHeader>
              <SheetTitle className="text-white">Menu</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col space-y-4 mt-8">
              {menuItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => scrollToSection(item.href)}
                  className="text-left text-lg text-slate-300 hover:text-yellow-400 transition-colors py-2"
                >
                  {item.label}
                </button>
              ))}
              
              <button
                onClick={() => {
                  navigate('/book-now');
                  setIsOpen(false);
                }}
                className="text-center w-[60%] mx-auto block text-lg py-2 px-3 rounded-lg bg-yellow-500 text-slate-950 hover:bg-yellow-600 transition-colors"
              >
                Book Now
              </button>
              {/* Temp Admin Link for Mobile */}
              <button
                onClick={() => {
                  navigate('/admin/dashboard');
                  setIsOpen(false);
                }}
                className="flex items-center justify-center space-x-2 text-center w-[60%] mx-auto text-lg py-2 px-3 rounded-lg bg-red-500/10 text-red-500 border border-red-500/30"
              >
                <span>Temp Admin</span>
              </button>
              

            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};
