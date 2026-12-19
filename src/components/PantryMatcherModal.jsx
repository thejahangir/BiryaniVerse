import { useEffect, useMemo, useState, useRef } from 'react';
import { useScrollLock } from '../hooks/useScrollLock';
import { useMotionState } from './Presence';
import { useDialog } from '../hooks/useDialog';
import { createPortal } from 'react-dom';
import { ArrowRight, ChefHat, Clock, Flame, Sparkles, Wheat, X } from 'lucide-react';

export default function PantryMatcherModal({ isOpen, onClose, onApplyMatch }) {
  const [rice, setRice] = useState('any');
  const [cookware, setCookware] = useState('handi');
  const [timeBudget, setTimeBudget] = useState('weekend');
  const [aromatics, setAromatics] = useState('royal');

  const dialogRef = useRef(null);
  const motion = useMotionState();
  useScrollLock(isOpen);
  useDialog({ isOpen, onClose, containerRef: dialogRef });

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const recommendations = useMemo(() => {
    const picks = [];

    if (rice === 'short') {
      picks.push({
        title: 'Bengaluru Donne Green-Herb Biryani',
        reason: 'Thrives on short-grain Seeraga Samba with everyday coriander, mint & pepper.',
        topic: 'Donne',
        duration: timeBudget === 'quick' ? 'quick' : 'all',
        query: 'Donne biryani',
      });
      picks.push({
        title: 'Thalassery Malabar Kaima Biryani',
        reason: 'Built for Kaima/Jeerakasala grains—no saffron required, relies on ghee, shallots & fennel.',
        topic: 'Malabar',
        duration: 'all',
        query: 'Thalassery Malabar biryani',
      });
      picks.push({
        title: 'Ambur / Dindigul Seeraga Samba Biryani',
        reason: 'Fast absorption cooking using dried chillies or shallots instead of saffron.',
        topic: '',
        duration: 'all',
        query: 'Ambur Dindigul biryani',
      });
    } else if (timeBudget === 'quick') {
      picks.push({
        title: 'Quick Egg, Prawn or Express Chicken Biryani',
        reason: 'Skips multi-hour marination and finishes under 45 minutes in a pressure cooker or pot.',
        topic: '',
        duration: 'quick',
        query: cookware === 'pressure' ? 'pressure cooker biryani' : 'quick biryani',
      });
      picks.push({
        title: 'Veg & Paneer Express Dum / Tahari',
        reason: 'Minimal prep time with basmati and pantry spices.',
        topic: 'Veg / Kathal',
        duration: 'quick',
        query: 'veg biryani quick',
      });
    } else if (aromatics === 'everyday') {
      picks.push({
        title: 'Bhatkali Coastal Onion-Chilli Biryani',
        reason: 'Famously uses zero yogurt, zero saffron, and zero kewra—pure caramelized onion & spice.',
        topic: '',
        duration: 'all',
        query: 'Bhatkali biryani',
      });
      picks.push({
        title: 'Bengaluru Donne Military Hotel Style',
        reason: 'Uses fresh coriander, mint & green chillies instead of floral essences.',
        topic: 'Donne',
        duration: 'all',
        query: 'Donne biryani',
      });
    } else {
      picks.push({
        title: 'Hyderabadi Kachchi Dum Biryani',
        reason: 'Ideal for aged basmati, heavy handi sealing, saffron milk & slow weekend dum.',
        topic: 'Hyderabadi',
        duration: 'all',
        query: 'Hyderabadi dum biryani',
      });
      picks.push({
        title: 'Lucknowi Awadhi Yakhni Biryani',
        reason: 'Showcases saffron, kewra & rose water with velvety strained yakhni broth.',
        topic: 'Lucknowi',
        duration: 'all',
        query: 'Lucknowi biryani',
      });
      picks.push({
        title: 'Kolkata Royal Aloo-Mutton Biryani',
        reason: 'Perfect weekend feast pairing aged basmati with saffron-braised potatoes.',
        topic: 'Kolkata',
        duration: 'all',
        query: 'Kolkata biryani',
      });
    }

    return picks;
  }, [rice, cookware, timeBudget, aromatics]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={dialogRef}
      data-motion={motion}
      role="dialog"
      aria-modal="true"
      aria-label="What can I cook?"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        className="anim-backdrop fixed inset-0 bg-espresso/70"
        onClick={onClose}
      />

      <div className="anim-modal relative z-10 w-full max-w-2xl rounded-3xl bg-cream dark:bg-espresso border border-sand dark:border-umber shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-charcoal/95 border-b border-sand dark:border-umber">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-saffron/15 text-saffron flex items-center justify-center">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-charcoal dark:text-cream">
                What can I cook?
              </h2>
              <p className="text-sm text-taupe-600 dark:text-taupe-300">
                Tell us what you have at home and we will suggest a biryani
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full bg-charcoal text-cream dark:bg-umber hover:bg-saffron transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Pantry Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300 mb-2.5">
                <Wheat className="w-3.5 h-3.5 text-saffron" />
                Which rice do you have?
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'any', label: 'Any rice' },
                  { id: 'basmati', label: 'Basmati' },
                  { id: 'short', label: 'Small-grain rice (Seeraga Samba / Kaima)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRice(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
                      rice === opt.id
                        ? 'bg-saffron text-white'
                        : 'bg-cream dark:bg-espresso border border-sand dark:border-umber text-taupe-800 dark:text-taupe-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300 mb-2.5">
                <Flame className="w-3.5 h-3.5 text-saffron" />
                Which pot do you have?
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'handi', label: 'Heavy pot (handi)' },
                  { id: 'pressure', label: 'Pressure Cooker' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCookware(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
                      cookware === opt.id
                        ? 'bg-saffron text-white'
                        : 'bg-cream dark:bg-espresso border border-sand dark:border-umber text-taupe-800 dark:text-taupe-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300 mb-2.5">
                <Clock className="w-3.5 h-3.5 text-leaf" />
                How much time do you have?
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'quick', label: 'Under 45 minutes' },
                  { id: 'weekend', label: '2 hours or more' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTimeBudget(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
                      timeBudget === opt.id
                        ? 'bg-leaf text-white'
                        : 'bg-cream dark:bg-espresso border border-sand dark:border-umber text-taupe-800 dark:text-taupe-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300 mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-saffron" />
                Do you have saffron and kewra?
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'royal', label: 'Yes, I have them' },
                  { id: 'everyday', label: 'No, keep it simple' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAromatics(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
                      aromatics === opt.id
                        ? 'bg-leaf text-white'
                        : 'bg-cream dark:bg-espresso border border-sand dark:border-umber text-taupe-800 dark:text-taupe-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Recommendations */}
          <div className="space-y-2.5">
            <h3 className="text-lg font-bold text-charcoal dark:text-cream">
              Biryanis you can make
            </h3>

            {recommendations.map((rec) => (
              <div
                key={rec.title}
                className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <h4 className="text-base font-bold text-charcoal dark:text-cream">
                    {rec.title}
                  </h4>
                  <p className="text-sm text-taupe-700 dark:text-taupe-200 mt-0.5">
                    {rec.reason}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onApplyMatch(rec);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold bg-saffron hover:bg-saffron-hover text-white shrink-0 transition-colors cursor-pointer"
                >
                  Show videos
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
