import { useEffect } from 'react';
import { Bookmark, ExternalLink, Navigation, X } from 'lucide-react';
import {
  Alberg,
  SortMode,
  getAlbergTimeGroupLabel,
  getMapsDirectionsUrl,
} from '../data/albergs';
import { AlbergScoreSummary, MAX_FAVORITES } from '../utils/shareState';
import { ResilientImage } from './ResilientImage';
import { TopographicProfile } from './TopographicProfile';

interface AlbergDetailModalProps {
  alberg: Alberg | null;
  sortMode: SortMode;
  onClose: () => void;
  pickRank: number; // -1 if not picked, 0..4 for #1..#5
  totalPicksCount: number;
  onTogglePick: (id: string) => void;
  scoreSummary?: AlbergScoreSummary;
}

export function AlbergDetailModal({
  alberg,
  sortMode,
  onClose,
  pickRank,
  totalPicksCount,
  onTogglePick,
  scoreSummary,
}: AlbergDetailModalProps) {
  useEffect(() => {
    if (!alberg) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [alberg, onClose]);

  if (!alberg) return null;

  const isPicked = pickRank !== -1;
  const isFull = !isPicked && totalPicksCount >= MAX_FAVORITES;
  const mapsRouteUrl = getMapsDirectionsUrl(alberg);
  const photosUrl = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(alberg.imagesQuery)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alberg-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white border-t sm:border border-[#E2E4DF] rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden h-[90dvh] sm:h-auto sm:max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#ECEEE9] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#555F58]">
              <span>{getAlbergTimeGroupLabel(alberg, sortMode)}</span>
              <span aria-hidden="true">·</span>
              <span>{alberg.comarca}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-medium text-[#171C18]">
                {alberg.carDurationShort} en cotxe
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{alberg.altitudeM} m d&apos;altitud</span>
            </div>
            <h2
              id="alberg-modal-title"
              className="font-serif text-xl sm:text-[28px] font-semibold text-[#171C18] leading-tight mt-1"
            >
              {alberg.name}
            </h2>
            {alberg.subtitle && (
              <p className="text-sm text-[#555F58] mt-0.5">{alberg.subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tancar la fitxa"
            className="w-10 h-10 rounded-lg border border-[#E2E4DF] text-[#171C18] flex items-center justify-center shrink-0 hover:bg-[#F6F6F3] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-6 sm:space-y-8">
          {/* Dual Real Visual Showcase: Official Hostel + Real Green Surroundings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <figure className="space-y-2">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#E8EBE7] border border-[#ECEEE9]">
                <ResilientImage
                  src={alberg.hostelImage}
                  alt={alberg.hostelImageAlt}
                  fallbackTitle={alberg.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="text-xs text-[#555F58] leading-relaxed">
                <span className="font-semibold text-[#171C18]">L&apos;alberg</span> —{' '}
                {alberg.hostelStyleNote}
              </figcaption>
            </figure>

            <figure className="space-y-2">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#1B3A2F] border border-[#ECEEE9]">
                <ResilientImage
                  src={alberg.natureImage}
                  alt={alberg.natureImageAlt}
                  fallbackTitle={alberg.hikingTitle}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="text-xs text-[#555F58] leading-relaxed">
                <span className="font-semibold text-[#1B4D3E]">Entorn verd proper</span> —{' '}
                {alberg.hikingTitle} ({alberg.environmentTag.toLowerCase()}).
              </figcaption>
            </figure>
          </div>

          {/* Core Travel & Hiking Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#ECEEE9]">
            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-semibold text-[#555F58]">
                  Temps en cotxe
                </h3>
                <p className="font-mono tabular-nums text-xl font-semibold text-[#171C18] mt-1">
                  {alberg.carDurationShort}
                </p>
                <p className="font-mono tabular-nums text-xs text-[#555F58] mt-0.5">
                  {alberg.carDisplay}
                </p>
              </div>

              <div className="pt-4 border-t border-[#ECEEE9]">
                <h3 className="text-xs font-semibold text-[#555F58]">
                  Temps i ruta en transport públic
                </h3>
                <p className="text-sm sm:text-[15px] text-[#171C18] leading-relaxed mt-1.5">
                  {alberg.publicTransportDisplay}
                </p>
              </div>

              {scoreSummary && scoreSummary.totalPoints > 0 && (
                <div className="pt-4 border-t border-[#ECEEE9]">
                  <h3 className="text-xs font-semibold text-[#555F58]">
                    Puntuació actual de la família
                  </h3>
                  <p className="text-sm text-[#1B4D3E] font-medium mt-1">
                    <span className="font-mono tabular-nums font-semibold">
                      {scoreSummary.totalPoints} punts
                    </span>{' '}
                    · {scoreSummary.voters.map((v) => `${v.name} (#${v.rank})`).join(', ')}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-semibold text-[#555F58]">
                  Senderisme i muntanya propers
                </h3>
                <p className="text-sm sm:text-[15px] text-[#171C18] leading-relaxed mt-1.5">
                  {alberg.hikingDisplay}
                </p>
                <p className="text-xs text-[#1B4D3E] font-medium mt-3">
                  {alberg.highlights.join(' · ')}
                </p>
              </div>

              <div className="pt-4 border-t border-[#ECEEE9]">
                <h3 className="text-xs font-semibold text-[#555F58]">
                  Tipus de destinació i accés sense cotxe
                </h3>
                <p className="text-sm font-medium text-[#1B4D3E] mt-1.5">
                  {alberg.settingType ?? 'Escapada natural'}
                </p>
                <p className="text-sm text-[#171C18] leading-relaxed mt-1.5">
                  {alberg.nearbyWithoutCar ??
                    'Consulteu la xarxa de bus i tren local abans de sortir. Molts centres naturals, pobles i serveis tenen connexions pròximes a peu o mitjançant transport públic.'}
                </p>
              </div>

              <div className="pt-4 border-t border-[#ECEEE9]">
                <TopographicProfile
                  points={alberg.terrainProfile}
                  altitudeM={alberg.altitudeM}
                  label={alberg.environmentTag}
                />
              </div>
            </div>
          </div>

          {/* Useful External Links */}
          <div className="pt-6 border-t border-[#ECEEE9] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <a
                href={mapsRouteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B4D3E] bg-[#EEF4F1] hover:bg-[#E1ECE7] rounded-lg transition-colors whitespace-nowrap"
              >
                <Navigation className="w-3.5 h-3.5" />
                Ruta a Google Maps
              </a>
              <a
                href={alberg.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#171C18] hover:text-[#1B4D3E] transition-colors whitespace-nowrap"
              >
                Fitxa oficial Xanascat
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={photosUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#171C18] hover:text-[#1B4D3E] transition-colors whitespace-nowrap"
              >
                Més fotos a Google
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <button
              type="button"
              onClick={() => onTogglePick(alberg.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] ${
                isPicked
                  ? 'bg-[#1B4D3E] text-white border-[#1B4D3E] hover:bg-[#143B2F]'
                  : 'bg-white text-[#171C18] border-[#D4D8D2] hover:border-[#1B4D3E] hover:text-[#1B4D3E]'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isPicked ? 'currentColor' : 'none'} />
              {isPicked
                ? `Preferit #${pickRank + 1}`
                : isFull
                  ? 'Top 5 complet'
                  : `Afegir al meu Top 5 (#${totalPicksCount + 1})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
