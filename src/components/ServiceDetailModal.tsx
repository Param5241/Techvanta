import React from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from '../context/RouterContext';
import { getServiceIcon } from '../lib/icons';
import type { ServiceItem } from '../types/site';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
}

export function ServiceDetailModal({ service, onClose }: ServiceDetailModalProps) {
  const { navigate } = useRouter();

  return (
    <AnimatePresence>
      {service && (
        <motion.div
          key="service-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          onClick={onClose}
        >
          <motion.div
            key={`service-modal-card-${service.id}`}
            initial={{ opacity: 0, scale: 0.94, y: 18, filter: 'blur(6px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.96, y: 10, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-2xl bg-gradient-to-br from-[#0A1326] via-[#0B1630] to-[#111232] border border-white/15 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const Icon = getServiceIcon(service.icon);
              return (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <motion.div
                        initial={{ scale: 0.8, rotate: -8 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 24, delay: 0.05 }}
                        className="w-11 h-11 rounded-xl bg-blue-600/20 border border-blue-500/35 flex items-center justify-center text-blue-400 shrink-0"
                      >
                        <Icon className="w-5 h-5" />
                      </motion.div>
                      <div>
                        <p className="text-xs text-blue-400 font-medium">
                          IT Service Specification
                        </p>
                        <h2
                          id="service-modal-title"
                          className="text-xl sm:text-2xl font-bold text-white"
                        >
                          {service.title}
                        </h2>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      onClick={onClose}
                      aria-label="Close service details"
                      className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>

                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: 0.06 }}
                    className="text-sm sm:text-base text-slate-300 leading-relaxed"
                  >
                    {service.fullDescription}
                  </motion.p>

                  {service.deliverables && service.deliverables.length > 0 && (
                    <div className="space-y-3 pt-2 border-t border-white/10">
                      <h3 className="text-sm font-semibold text-white">
                        Key Engineering Deliverables
                      </h3>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {service.deliverables.map((item, idx) => (
                          <motion.li
                            key={idx}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              type: 'spring',
                              stiffness: 380,
                              damping: 26,
                              delay: 0.08 + idx * 0.045,
                            }}
                            className="flex items-start gap-2.5 text-sm text-slate-300"
                          >
                            <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-end gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={onClose}
                      className="px-4 py-2 rounded-lg border border-white/15 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 cursor-pointer"
                    >
                      Close
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        const title = service.title;
                        onClose();
                        navigate(`/contact?subject=${encodeURIComponent(`Enquiry: ${title}`)}`);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white cursor-pointer"
                    >
                      Request Consultation
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </div>
                </>
              );
            })()}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
