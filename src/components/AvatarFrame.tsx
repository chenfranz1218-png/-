import { useState } from 'react';
import { Bot, Cpu, Trophy } from 'lucide-react';

interface AvatarFrameProps {
  src: string;
  alt: string;
  variant: 'player' | 'ai' | 'crest';
  className?: string;
  halo?: boolean;
  shape?: 'rounded' | 'circle';
}

export function AvatarFrame({
  src,
  alt,
  variant,
  className = 'w-14 h-14',
  halo = false,
  shape = 'rounded',
}: AvatarFrameProps) {
  const [hasError, setHasError] = useState(false);

  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  const fallbackPalette =
    variant === 'player'
      ? 'from-teal-950 via-slate-900 to-slate-950 text-teal-300'
      : variant === 'ai'
      ? 'from-amber-950/90 via-slate-900 to-teal-950 text-amber-300'
      : 'from-amber-900/70 via-slate-900 to-slate-950 text-yellow-300';

  const innerContent = hasError ? (
    <div
      className={`flex items-center justify-center bg-gradient-to-br ${fallbackPalette} border border-teal-500/40 shrink-0 w-full h-full ${shapeClass}`}
      aria-label={alt}
    >
      {variant === 'player' && <Cpu className="w-1/2 h-1/2" />}
      {variant === 'ai' && <Bot className="w-1/2 h-1/2" />}
      {variant === 'crest' && <Trophy className="w-1/2 h-1/2" />}
    </div>
  ) : (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover w-full h-full bg-slate-950 ${shapeClass}`}
    />
  );

  if (halo) {
    return (
      <div className={`relative shrink-0 inline-flex items-center justify-center ${className}`}>
        {/* 科技修仙旋轉靈氣陣法光環 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-amber-300/70 shadow-[0_0_20px_rgba(45,212,191,0.35)] master-halo-ring"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-0.5 rounded-full bg-gradient-to-tr from-teal-400/50 via-amber-300/40 to-cyan-300/50 blur-[2px]"
        />
        <div
          className={`relative w-full h-full overflow-hidden border-2 border-amber-300/80 bg-slate-950 ${shapeClass}`}
        >
          {innerContent}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden border border-teal-500/30 shrink-0 bg-slate-950 ${shapeClass} ${className}`}
    >
      {innerContent}
    </div>
  );
}
