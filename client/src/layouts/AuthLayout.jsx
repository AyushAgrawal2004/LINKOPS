import { Zap, BarChart3, ShieldCheck } from 'lucide-react';
import { TypewriterText } from '../components/TypewriterText';

export const AuthLayout = ({
  children,
  title,
  subtitle,
  code = 'AUTH // 00',
  wide = false,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-6">
      <div
        className={`w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch ${
          wide ? 'max-w-6xl' : 'max-w-5xl'
        }`}
      >
        {/* Left Nothing-Inspired Spec & Branding Panel */}
        <div
          className={`${
            wide ? 'lg:col-span-4' : 'lg:col-span-5'
          } nothing-panel-strong rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 animate-panel-in`}
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl border border-[#DBE0EB]/30 bg-[#08090D] grid grid-cols-3 gap-[3px] p-1.5">
                  <span className="rounded-full bg-[#DBE0EB]" />
                  <span className="rounded-full bg-[#DBE0EB]/30" />
                  <span className="rounded-full bg-[#DBE0EB]" />
                  <span className="rounded-full bg-[#DBE0EB]/30" />
                  <span className="rounded-full bg-[#D71921] animate-pulse-red" />
                  <span className="rounded-full bg-[#DBE0EB]/30" />
                  <span className="rounded-full bg-[#DBE0EB]" />
                  <span className="rounded-full bg-[#DBE0EB]/30" />
                  <span className="rounded-full bg-[#DBE0EB]" />
                </div>
                <span className="font-dot text-2xl font-bold tracking-[0.14em] uppercase text-[#DBE0EB]">
                  LINKOPS
                </span>
              </div>
              <span className="w-2 h-2 rounded-full bg-[#D71921] animate-pulse-red" />
            </div>

            <div className="space-y-3 pt-2">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#DBE0EB]/65 min-h-[1rem]">
                <TypewriterText
                  phrases={[
                    'URL ROUTING SYSTEM // V1.0',
                    '302 REDIRECT ENGINE // READY',
                    'DOT MATRIX CONSOLE // ACTIVE',
                    'DOODLE IDENTITY // DICEBEAR',
                  ]}
                  speed={22}
                  deleteSpeed={12}
                  pauseMs={1050}
                />
              </p>
              <h1 className="font-dot text-3xl sm:text-4xl font-bold leading-tight text-[#DBE0EB] min-h-[4.5rem]">
                <TypewriterText
                  phrases={[
                    'MINIMALIST LINK OPS.',
                    'FAST 302 REDIRECTS.',
                    'LIVE CLICK MATRIX.',
                  ]}
                  speed={28}
                  deleteSpeed={16}
                  pauseMs={1400}
                  keepCursor
                />
              </h1>
              <p className="text-xs leading-relaxed text-[#DBE0EB]/68">
                Compress long endpoints into clean short codes. Track every click in real time from an isolated personal matrix.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-white/15">
            <div className="liquid-glass-subtle flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#DBE0EB]/85 py-2 px-3 rounded-xl hover:border-white/30 transition-colors">
              <span className="inline-flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-[#DBE0EB]" />
                302 REDIRECT
              </span>
              <span className="text-[#DBE0EB]/55">INSTANT</span>
            </div>
            <div className="liquid-glass-subtle flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#DBE0EB]/85 py-2 px-3 rounded-xl hover:border-white/30 transition-colors">
              <span className="inline-flex items-center gap-2">
                <BarChart3 className="w-3.5 h-3.5 text-[#DBE0EB]" />
                CLICK MATRIX
              </span>
              <span className="text-[#DBE0EB]/55">LIVE</span>
            </div>
            <div className="liquid-glass-subtle flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#DBE0EB]/85 py-2 px-3 rounded-xl hover:border-white/30 transition-colors">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#DBE0EB]" />
                JWT SESSION
              </span>
              <span className="text-[#DBE0EB]/55">ISOLATED</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div
          className={`${
            wide ? 'lg:col-span-8' : 'lg:col-span-7'
          } nothing-panel-strong rounded-3xl p-6 sm:p-8 flex flex-col justify-center animate-panel-in`}
          style={{ animationDelay: '90ms' }}
        >
          <div className="mb-6">
            <div className="liquid-glass-subtle inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] text-[#DBE0EB]/80 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#DBE0EB]" />
              {code}
            </div>
            <h2 className="font-dot text-2xl sm:text-3xl font-bold tracking-wide text-[#DBE0EB] uppercase">
              <TypewriterText text={title} speed={45} />
            </h2>
            <p className="text-xs text-[#DBE0EB]/65 mt-1.5">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};
