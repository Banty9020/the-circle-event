import React from 'react';
import { Youtube, Instagram, Phone, Mail, Facebook, Twitter, MapPin } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext';

export const Footer = () => {
  const { content } = useSiteContent();

  const socialLinks = [
    {
      icon: Youtube,
      href: 'https://youtube.com/@thecircleevent',
      label: 'YouTube',
      color: 'hover:text-red-500'
    },
    {
      icon: Instagram,
      href: 'https://instagram.com/thecircleevent',
      label: 'Instagram',
      color: 'hover:text-pink-500'
    },
    {
      icon: Mail,
      href: 'mailto:contact@thecircleevent.com',
      label: 'Email Us',
      color: 'hover:text-blue-500'
    },
    {
      icon: Phone,
      href: 'https://wa.me/919096762483',
      label: 'WhatsApp: +91 90967 62483',
      color: 'hover:text-green-500'
    }
  ];

  return (
    <footer id="contact" className="bg-slate-900 border-t border-slate-800 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo and Brand */}
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
              <span className="text-slate-900 font-bold text-2xl">C</span>
            </div>
            <h3 className="text-2xl font-bold text-white">The Circle Event</h3>
          </div>

          <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
            {content?.footer?.text || "Your one-stop destination for all event entertainment needs. Making your celebrations unforgettable, one event at a time."}
          </p>

          {/* Social Links */}
          <div className="flex justify-center items-center space-x-6 mb-8">
            {socialLinks.map((social) => {
              const IconComponent = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center space-x-2 text-slate-300 ${social.color} transition-colors group`}
                >
                  <div className="p-3 bg-slate-800 rounded-full group-hover:bg-slate-700 transition-colors">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  {social.label.includes('WhatsApp') && (
                    <span className="hidden md:inline text-sm">{social.label}</span>
                  )}
                </a>
              );
            })}
          </div>

          {/* Divider */}
          <div className="border-t border-slate-800 pt-8">
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} The Circle Event. All Rights Reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
