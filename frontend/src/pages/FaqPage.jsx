import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import api from '../services/api';
import SectionHeading from '../components/SectionHeading';
import LoadingSpinner from '../components/LoadingSpinner';
import { HorizontalParallaxTrack, ParallaxWaveAccent } from '../components/HorizontalParallax';

export default function FaqPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openIdx, setOpenIdx] = useState(0);

  useEffect(() => {
    api
      .get('/faqs')
      .then((res) => setFaqs(res.data.faqs || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="relative pt-28 pb-20 overflow-x-clip">
      <ParallaxWaveAccent direction="left" variant="dark" />
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <HorizontalParallaxTrack direction="left" distance={16} pointerStrength={5}>
          <SectionHeading
            eyebrow="Help Center"
            title="Frequently Asked Questions"
            subtitle="Clear answers on check-in rules, safety gear, Razorpay advance booking, and weather cancellations."
          />
        </HorizontalParallaxTrack>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <HorizontalParallaxTrack direction="right" distance={18} pointerStrength={-6} className="mt-12">
            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div key={faq.id} className="frosted-panel overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between px-6 py-4 text-left font-semibold text-slate-950"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`h-5 w-5 text-teal-700 transition ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-200 px-6 py-4 text-sm leading-relaxed text-slate-700">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </HorizontalParallaxTrack>
        )}
      </div>
    </div>
  );
}
