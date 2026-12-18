import { useEffect, useState, useRef } from 'react';
import { useDialog } from '../hooks/useDialog';
import { createPortal } from 'react-dom';
import { ArrowRight, Compass, MapPin, Store, Wheat, X } from 'lucide-react';
import { ATLAS_REGIONS } from '../data/culinaryCompanion';

export default function BiryaniAtlasModal({ isOpen, onClose, onSelectRegion }) {
  const [selectedPin, setSelectedPin] = useState(
    ATLAS_REGIONS.find((r) => r.id === 'hyderabad') || ATLAS_REGIONS[0]
  );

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

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Interactive South Asia Biryani Atlas"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        className="fixed inset-0 bg-[#181512]/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-5xl rounded-3xl bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-[#24211E]/95 border-b border-[#EADFCF] dark:border-[#352F29]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#477447]/15 text-[#477447] dark:text-[#8CCF8C] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#24211E] dark:text-[#FFF8ED]">
                South Asia Biryani Atlas
              </h2>
              <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D]">
                Click any city pin to trace spice routes, signature rice & regional videos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Biryani Atlas"
            className="p-2 rounded-full bg-[#24211E] text-[#FFF8ED] dark:bg-[#352F29] hover:bg-[#E58A22] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Map + Inspector Grid */}
        <div className="grid lg:grid-cols-12 flex-1 overflow-y-auto">
          {/* Interactive SVG Subcontinent Map */}
          <div className="lg:col-span-7 p-4 sm:p-6 flex items-center justify-center bg-gradient-to-br from-[#F7E8D0] via-[#FFF8ED] to-[#EFE1CA] dark:from-[#201C18] dark:via-[#181512] dark:to-[#24211E] border-b lg:border-b-0 lg:border-r border-[#EADFCF] dark:border-[#352F29]">
            <svg
              viewBox="0 0 420 460"
              className="w-full max-w-[420px] h-auto select-none drop-shadow-sm"
              role="img"
              aria-label="Map of regional biryani traditions across South Asia"
            >
              {/* Subtle Stylized Subcontinent Silhouette */}
              <path
                d="M158 34 L204 42 L222 76 L246 96 L282 126 L326 142 L352 162 L334 202 L298 228 L272 252 L248 286 L224 334 L208 386 L186 430 L166 422 L144 378 L126 324 L112 266 L82 232 L54 202 L48 164 L82 122 L116 92 L138 56 Z"
                className="fill-[#FFFDF9] dark:fill-[#2A2520] stroke-[#D7C3A5] dark:stroke-[#4A4137]"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Historical Migration & Spice Trade Routes */}
              <path
                d="M162 122 Q185 132 205 145 T292 196"
                fill="none"
                stroke="#E58A22"
                strokeWidth="2"
                strokeDasharray="5 4"
                opacity="0.65"
              />
              <path
                d="M162 122 Q165 205 178 274 T168 356 T178 404"
                fill="none"
                stroke="#477447"
                strokeWidth="2"
                strokeDasharray="5 4"
                opacity="0.6"
              />
              <path
                d="M68 168 Q105 255 132 332 T146 390"
                fill="none"
                stroke="#E58A22"
                strokeWidth="1.75"
                strokeDasharray="4 4"
                opacity="0.5"
              />

              {/* City Pins */}
              {ATLAS_REGIONS.map((pin) => {
                const isSelected = selectedPin?.id === pin.id;
                return (
                  <g
                    key={pin.id}
                    transform={`translate(${pin.x}, ${pin.y})`}
                    onClick={() => setSelectedPin(pin)}
                    className="cursor-pointer group"
                  >
                    {isSelected && (
                      <circle
                        r="16"
                        className="fill-[#E58A22]/25 animate-ping"
                      />
                    )}
                    <circle
                      r={isSelected ? '9' : '6.5'}
                      className={
                        isSelected
                          ? 'fill-[#E58A22] stroke-white dark:stroke-[#181512]'
                          : 'fill-[#477447] stroke-white dark:stroke-[#181512] group-hover:fill-[#E58A22]'
                      }
                      strokeWidth="2.5"
                    />
                    <text
                      x="11"
                      y="4"
                      className={`text-[10px] font-bold transition-colors ${
                        isSelected
                          ? 'fill-[#C97110] dark:fill-[#E58A22]'
                          : 'fill-[#24211E] dark:fill-[#FFF8ED]'
                      }`}
                    >
                      {pin.city}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Region Story & Actions */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            {selectedPin && (
              <>
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#E58A22] text-white">
                      <MapPin className="w-3 h-3" />
                      {selectedPin.city}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#477447]/15 text-[#477447] dark:text-[#8CCF8C]">
                      {selectedPin.regionKey}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#85796D] dark:text-[#A3988C] block">
                      Culinary Lineage
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-[#24211E] dark:text-[#FFF8ED] mt-0.5">
                      {selectedPin.route}
                    </h3>
                  </div>

                  <p className="text-sm text-[#5C534A] dark:text-[#CFC5B9] leading-relaxed">
                    {selectedPin.summary}
                  </p>

                  <div className="p-3.5 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                      <Wheat className="w-4 h-4 text-[#E58A22] shrink-0" />
                      <span className="text-[#24211E] dark:text-[#FFF8ED]">
                        <strong>Signature Rice:</strong> {selectedPin.rice}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-xs">
                      <Store className="w-4 h-4 text-[#477447] shrink-0 mt-0.5" />
                      <span className="text-[#5C534A] dark:text-[#CFC5B9]">
                        <strong className="text-[#24211E] dark:text-[#FFF8ED]">
                          Iconic Houses:
                        </strong>{' '}
                        {selectedPin.streetSpots.join(' • ')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Region Switcher + CTA */}
                <div className="space-y-3 pt-4 border-t border-[#EADFCF] dark:border-[#352F29]">
                  <div className="flex flex-wrap gap-1.5">
                    {ATLAS_REGIONS.map((pin) => (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => setSelectedPin(pin)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                          selectedPin.id === pin.id
                            ? 'bg-[#24211E] text-[#FFF8ED] dark:bg-[#FFF8ED] dark:text-[#24211E]'
                            : 'bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] text-[#6E645A] dark:text-[#B5AA9D] hover:border-[#E58A22]'
                        }`}
                      >
                        {pin.city}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectRegion(selectedPin.topicFilter);
                      onClose();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold bg-[#E58A22] hover:bg-[#CF7816] text-white shadow-sm transition-colors cursor-pointer"
                  >
                    Watch {selectedPin.city} Biryani Videos
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
