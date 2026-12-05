import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ServiceDetailModal } from '../components/ServiceDetailModal';
import { useRouter } from '../context/RouterContext';
import { useSite } from '../context/SiteContext';
import { getServiceIcon } from '../lib/icons';
import type { ServiceItem } from '../types/site';

export function ServicesPage() {
  const { site, loading } = useSite();
  const { navigate } = useRouter();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const services = site?.services || [];

  return (
    <div>
      <section className="bg-gradient-to-b from-[#040A17] to-[#081228] border-b border-white/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-semibold text-blue-400">IT Services Portfolio</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl">
            Comprehensive Software, Automation & Infrastructure Services
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Ten specialised engineering practices designed to take organisations from initial
            architecture through automated testing, cloud deployment, and continuous support.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 text-slate-900 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-56 rounded-xl border border-slate-200 bg-white animate-pulse p-6"
                />
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-3">
              <p className="text-base font-semibold text-slate-900">No visible services configured</p>
              <p className="text-sm text-slate-600">
                Services can be added and published from the Techvanta Solutions Admin Panel.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, idx) => {
                const Icon = getServiceIcon(service.icon);
                return (
                  <motion.article
                    key={service.id}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                    onClick={() => setSelectedService(service)}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-950/5 transition-colors cursor-pointer"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <h2 className="text-xl font-bold text-slate-950">{service.title}</h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>

                    <div className="pt-5 mt-6 border-t border-slate-100 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:text-blue-800">
                        Learn More
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(
                            `/contact?subject=${encodeURIComponent(`Enquiry: ${service.title}`)}`
                          );
                        }}
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        Enquire
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
