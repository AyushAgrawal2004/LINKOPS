import { Check, Shuffle, Sparkles } from 'lucide-react';
import { DoodleAvatar } from './DoodleAvatar';
import { AVATAR_STYLES } from '../utils/avatar';

export const DoodleAvatarPicker = ({
  baseName,
  avatarStyle,
  avatarSeed,
  onChangeStyle,
  onChangeSeed,
  showSeedInput = false,
}) => {
  const effectiveBase = (baseName || '').trim() || 'LinkOps';
  const effectiveSeed = (avatarSeed || '').trim() || effectiveBase;

  const quickVariants = [
    effectiveBase,
    `${effectiveBase}-02`,
    `${effectiveBase}-03`,
    `${effectiveBase}-04`,
    `${effectiveBase}-ops`,
    `${effectiveBase}-dot`,
  ];

  const handleRandomSeed = () => {
    const suffix = Math.random().toString(36).slice(2, 7);
    onChangeSeed(`${effectiveBase}-${suffix}`);
  };

  return (
    <div className="space-y-4">
      {/* Active Avatar Preview */}
      <div className="liquid-glass-subtle flex items-center gap-4 p-3.5 rounded-2xl">
        <DoodleAvatar
          style={avatarStyle}
          seed={effectiveSeed}
          alt={effectiveBase}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl shadow-lg"
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#DBE0EB]/60 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D71921] animate-pulse-red" />
            STYLE: {avatarStyle.toUpperCase()}
          </p>
          <p className="text-xs font-bold text-[#DBE0EB] truncate">
            SEED: {effectiveSeed}
          </p>
          <div className="flex flex-wrap gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => onChangeSeed(effectiveBase)}
              className="liquid-glass-subtle inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] text-[#DBE0EB] hover:border-white/35 transition-all cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              Use Name
            </button>
            <button
              type="button"
              onClick={handleRandomSeed}
              className="liquid-glass-subtle inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] text-[#DBE0EB] hover:border-white/35 transition-all cursor-pointer"
            >
              <Shuffle className="w-3 h-3" />
              Randomize
            </button>
          </div>
        </div>
      </div>

      {/* Doodle Art Style Selector */}
      <div>
        <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#DBE0EB]/60 mb-2">
          Doodle Art Style
        </span>
        <div className="grid grid-cols-3 gap-2">
          {AVATAR_STYLES.map((style) => {
            const selected = avatarStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onChangeStyle(style.id)}
                className={`px-2.5 py-2 rounded-xl text-left border transition-all cursor-pointer ${
                  selected
                    ? 'liquid-glass-btn-primary'
                    : 'liquid-glass-subtle text-[#DBE0EB] hover:border-white/35'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold truncate">
                    {style.label}
                  </span>
                  {selected && <Check className="w-3 h-3 shrink-0" />}
                </div>
                <span
                  className={`block text-[9px] uppercase tracking-[0.14em] mt-0.5 ${
                    selected ? 'text-[#08090D]/65' : 'text-[#DBE0EB]/45'
                  }`}
                >
                  {style.tag}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {showSeedInput && (
        <div>
          <label
            htmlFor="avatarSeed"
            className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#DBE0EB]/60 mb-2"
          >
            Avatar Seed (Defaults to Username)
          </label>
          <input
            id="avatarSeed"
            type="text"
            value={avatarSeed}
            onChange={(e) => onChangeSeed(e.target.value)}
            placeholder={effectiveBase}
            className="liquid-glass-input w-full px-3.5 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
          />
        </div>
      )}

      {/* Quick Pick Variants */}
      <div>
        <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#DBE0EB]/60 mb-2">
          Select Doodle Variant
        </span>
        <div className="grid grid-cols-6 gap-2">
          {quickVariants.map((variantSeed) => {
            const isActive = effectiveSeed === variantSeed;
            return (
              <button
                key={variantSeed}
                type="button"
                onClick={() => onChangeSeed(variantSeed)}
                title={`Select variant: ${variantSeed}`}
                className={`p-1 rounded-xl border transition-all cursor-pointer hover:scale-105 ${
                  isActive
                    ? 'border-[#D71921] bg-[#D71921]/20 ring-1 ring-[#D71921]'
                    : 'liquid-glass-subtle hover:border-white/40'
                }`}
              >
                <DoodleAvatar
                  style={avatarStyle}
                  seed={variantSeed}
                  alt={variantSeed}
                  className="w-full aspect-square rounded-lg border-0"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
