import React from 'react';
import { Award, Users, TrendingUp } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext';

export const AboutSection = () => {
  const { content } = useSiteContent();
  const aboutInfo = content?.about;

  return (
    <section id="about" className="bg-slate-950 py-16">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-12">
          ABOUT US
        </h2>

        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-yellow-500 mb-2">
                  {aboutInfo?.founderName || 'Dev R. Chauhan'}
                </h3>
                <p className="text-slate-400 font-medium">
                  Founder & Event Specialist
                </p>
              </div>

              <p className="text-slate-300 leading-relaxed mb-6 whitespace-pre-wrap">
                {aboutInfo?.description || 'The Circle Event is your one-stop destination for all event entertainment needs.'}
              </p>

              {/* Achievements */}
              <div className="grid grid-cols-3 gap-4 mt-8">
                {(aboutInfo?.stats || []).map((achievement, index) => {
                  const icons = [Award, Users, TrendingUp];
                  const IconComponent = icons[index];
                  
                  return (
                    <div
                      key={index}
                      className="text-center p-4 bg-slate-900 rounded-xl border border-slate-800 hover:border-yellow-500/50 transition-all duration-300"
                    >
                      <IconComponent className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-white mb-1">
                        {achievement.value}
                      </div>
                      <div className="text-xs text-slate-400">
                        {achievement.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Image */}
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden border-4 border-yellow-500/20 shadow-2xl shadow-yellow-500/20">
                <img
                  src="https://images.pexels.com/photos/28688972/pexels-photo-28688972.jpeg"
                  alt="Event Management"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
              </div>

              {/* Experience Badge */}
              <div className="absolute -bottom-6 -right-6 bg-yellow-500 text-slate-900 rounded-2xl p-6 shadow-xl">
                <div className="text-4xl font-bold">{aboutInfo?.experience || '5+'}</div>
                <div className="text-sm font-semibold">Years Experience</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
