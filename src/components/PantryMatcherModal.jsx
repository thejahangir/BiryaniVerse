import { useEffect, useMemo, useState, useRef } from 'react';
import { useDialog } from '../hooks/useDialog';
import { createPortal } from 'react-dom';
import { ArrowRight, ChefHat, Clock, Flame, Sparkles, Wheat, X } from 'lucide-react';

export default function PantryMatcherModal({ isOpen, onClose, onApplyMatch }) {
  const [rice, setRice] = useState('any');
  const [cookware, setCookware] = useState('handi');
  const [timeBudget, setTimeBudget] = useState('weekend');
  const [aromatics, setAromatics] = useState('royal');

  const dialogRef = useRef(null);
  useDialog({ isOpen, onClose, containerRef: dialogRef });

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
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
      role="dialog"
      aria-modal="true"
      aria-label="What is in my kitchen matcher"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        className="fixed inset-0 bg-[#181512]/70 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-[#24211E]/95 border-b border-[#EADFCF] dark:border-[#352F29]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E58A22]/15 text-[#E58A22] flex items-center justify-center">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#24211E] dark:text-[#FFF8ED]">
                What&apos;s in My Kitchen?
              </h2>
              <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D]">
                Match your pantry grains, cookware & time to the ideal biryani style
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close kitchen matcher"
            className="p-2 rounded-full bg-[#24211E] text-[#FFF8ED] dark:bg-[#352F29] hover:bg-[#E58A22] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Pantry Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29]">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2.5">
                <Wheat className="w-3.5 h-3.5 text-[#E58A22]" />
                Rice on Hand
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'any', label: 'Any Rice' },
                  { id: 'basmati', label: 'Basmati' },
                  { id: 'short', label: 'Seeraga Samba / Kaima' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRice(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      rice === opt.id
                        ? 'bg-[#E58A22] text-white'
                        : 'bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#4E463E] dark:text-[#CFC5B9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29]">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2.5">
                <Flame className="w-3.5 h-3.5 text-[#E58A22]" />
                Cookware
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'handi', label: 'Heavy Handi / Pot' },
                  { id: 'pressure', label: 'Pressure Cooker' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCookware(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      cookware === opt.id
                        ? 'bg-[#E58A22] text-white'
                        : 'bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#4E463E] dark:text-[#CFC5B9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29]">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2.5">
                <Clock className="w-3.5 h-3.5 text-[#477447]" />
                Time Budget
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'quick', label: 'Quick (<45m)' },
                  { id: 'weekend', label: 'Full Dum Session' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTimeBudget(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      timeBudget === opt.id
                        ? 'bg-[#477447] text-white'
                        : 'bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#4E463E] dark:text-[#CFC5B9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29]">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E58A22]" />
                Pantry Aromatics
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'royal', label: 'Saffron & Kewra Ready' },
                  { id: 'everyday', label: 'No Saffron / Everyday' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAromatics(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      aromatics === opt.id
                        ? 'bg-[#477447] text-white'
                        : 'bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#4E463E] dark:text-[#CFC5B9]'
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
            <h3 className="font-serif text-lg font-bold text-[#24211E] dark:text-[#FFF8ED]">
              Recommended Biryani Styles for Your Setup
            </h3>

            {recommendations.map((rec) => (
              <div
                key={rec.title}
                className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <h4 className="font-serif text-base font-bold text-[#24211E] dark:text-[#FFF8ED]">
                    {rec.title}
                  </h4>
                  <p className="text-xs text-[#5C534A] dark:text-[#CFC5B9] mt-0.5">
                    {rec.reason}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onApplyMatch(rec);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#E58A22] hover:bg-[#CF7816] text-white shrink-0 transition-colors cursor-pointer"
                >
                  Find Videos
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
