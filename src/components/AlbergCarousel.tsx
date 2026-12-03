import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Expand,
  Navigation,
  RotateCw,
} from 'lucide-react';
import {
  Alberg,
  SortMode,
  getAlbergTimeGroupLabel,
  getMapsDirectionsUrl,
} from '../data/albergs';
import { AlbergScoreSummary, MAX_FAVORITES } from '../utils/shareState';
import { ResilientImage } from './ResilientImage';
import { TopographicProfile } from './TopographicProfile';

interface AlbergCarouselProps {
  albergs: Alberg[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  sortMode: SortMode;
  myPicks: string[];
  onTogglePick: (id: string) => void;
  onOpenDetail: (alberg: Alberg) => void;
  scores: Map<string, AlbergScoreSummary>;
}

export function AlbergCarousel({
  albergs,
  activeIndex,
  onActiveIndexChange,
  sortMode,
  myPicks,
  onTogglePick,
  onOpenDetail,
  scores,
}: AlbergCarouselProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const safeIndex = Math.min(Math.max(activeIndex, 0), Math.max(albergs.length - 1, 0));
  const current = albergs[safeIndex];
  const prevAlberg = safeIndex > 0 ? albergs[safeIndex - 1] : null;
  const nextAlberg = safeIndex < albergs.length - 1 ? albergs[safeIndex + 1] : null;

  useEffect(() => {
    setIsFlipped(false);
  }, [current?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft' && safeIndex > 0) {
        e.preventDefault();
        onActiveIndexChange(safeIndex - 1);
      } else if (e.key === 'ArrowRight' && safeIndex < albergs.length - 1) {
        e.preventDefault();
        onActiveIndexChange(safeIndex + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [safeIndex, albergs.length, onActiveIndexChange]);

  if (!current) {
    return (
      <div className="bg-white border border-[#E2E4DF] rounded-2xl p-12 text-center">
        <p className="font-serif text-xl text-[#171C18]">Cap alberg coincideix amb aquest filtre.</p>
        <p className="text-sm text-[#555F58] mt-2">
          Prova de canviar el rang de temps o esborrar la cerca.
        </p>
      </div>
    );
  }

  const pickRank = myPicks.indexOf(current.id);
  const isPicked = pickRank !== -1;
  const scoreSummary = scores.get(current.id);
  const isFull = !isPicked && myPicks.length >= MAX_FAVORITES;

  const peekTimeLabel = (item: Alberg) =>
    sortMode === 'publicTransport'
      ? `${item.publicTransportDurationShort} transport públic`
      : `${item.carDurationShort} en cotxe`;

  const goPrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (safeIndex > 0) onActiveIndexChange(safeIndex - 1);
  };

  const goNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (safeIndex < albergs.length - 1) onActiveIndexChange(safeIndex + 1);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
    didSwipeRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;

    // Trigger slide only on deliberate horizontal swipe
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      didSwipeRef.current = true;
      if (dx < 0 && safeIndex < albergs.length - 1) {
        onActiveIndexChange(safeIndex + 1);
      } else if (dx > 0 && safeIndex > 0) {
        onActiveIndexChange(safeIndex - 1);
      }
      setTimeout(() => {
        didSwipeRef.current = false;
      }, 250);
    }
  };

  const handleCardClick = () => {
    if (didSwipeRef.current) return;
    setIsFlipped((prev) => !prev);
  };

  const pickButtonLabel = isPicked
    ? `Preferit #${pickRank + 1}`
    : isFull
      ? 'Top 5 ple'
      : `Afegir (#${myPicks.length + 1}/5)`;

  return (
    <section
      aria-label="Carrusel d'albergs ordenats per temps de trajecte"
      className="relative w-full"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Carousel Stage */}
      <div className="relative flex items-start justify-center gap-3 xl:gap-4 py-1">
        {/* Peeking Previous Card (Desktop) */}
        <div className="hidden xl:block w-[260px] shrink-0">
          {prevAlberg ? (
            <button
              type="button"
              onClick={goPrev}
              className="group w-full text-left bg-white border border-[#E2E4DF] rounded-2xl overflow-hidden opacity-55 hover:opacity-85 transition-all duration-200 scale-[0.94] hover:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
              aria-label={`Anar a l'alberg anterior: ${prevAlberg.name}`}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#E8EBE7]">
                <ResilientImage
                  src={prevAlberg.hostelImage}
                  alt={prevAlberg.hostelImageAlt}
                  fallbackTitle={prevAlberg.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                  <div className="font-mono tabular-nums text-xs text-white/95">
                    {peekTimeLabel(prevAlberg)}
                  </div>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-[#555F58] truncate">{prevAlberg.comarca}</p>
                <h3 className="font-serif text-base font-semibold text-[#171C18] truncate mt-0.5">
                  {prevAlberg.name}
                </h3>
                <p className="text-xs text-[#555F58] truncate mt-1.5">{prevAlberg.hikingTitle}</p>
              </div>
            </button>
          ) : (
            <div className="h-[340px]" aria-hidden="true" />
          )}
        </div>

        {/* Left Arrow Button (Desktop Only - Mobile uses semi-transparent overlay arrows) */}
        <button
          type="button"
          onClick={goPrev}
          disabled={safeIndex === 0}
          aria-label="Alberg anterior"
          className="hidden xl:flex z-20 shrink-0 w-11 h-11 rounded-full bg-white border border-[#D4D8D2] text-[#171C18] items-center justify-center shadow-sm transition-all duration-150 hover:border-[#1B4D3E] hover:text-[#1B4D3E] disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Center Active 3D Flip Card Wrapper (strictly fits 100% width on mobile!) */}
        <div className="relative w-full max-w-[460px] min-w-0">
          {/* Mobile Semi-Transparent Floating Prev/Next Overlay Buttons */}
          <button
            type="button"
            onClick={goPrev}
            disabled={safeIndex === 0}
            aria-label="Alberg anterior"
            className="xl:hidden absolute left-2.5 top-[110px] sm:top-[134px] -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 active:bg-black/75 backdrop-blur-xs border border-white/25 text-white flex items-center justify-center shadow-md transition-opacity duration-150 disabled:opacity-25 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={safeIndex === albergs.length - 1}
            aria-label="Següent alberg"
            className="xl:hidden absolute right-2.5 top-[110px] sm:top-[134px] -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 active:bg-black/75 backdrop-blur-xs border border-white/25 text-white flex items-center justify-center shadow-md transition-opacity duration-150 disabled:opacity-25 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* 3D Flip Stage using CSS Grid stacking so height NEVER clips bottom buttons! */}
          <div className="flip-stage w-full">
            <div
              className={`flip-card-inner grid w-full cursor-pointer ${
                isFlipped ? 'is-flipped' : ''
              }`}
              onClick={handleCardClick}
              role="button"
              tabIndex={0}
              aria-pressed={isFlipped}
              aria-label={
                isFlipped
                  ? `Mostrant l'entorn verd de ${current.name}. Clica per tornar a la foto de l'alberg.`
                  : `Mostrant l'alberg ${current.name}. Clica per girar la targeta i veure l'entorn verd.`
              }
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
            >
              {/* FRONT FACE: L'ALBERG & TEMPS DE TRAJECTE */}
              <article className="flip-card-face col-start-1 row-start-1 bg-white border border-[#DCDFD9] rounded-2xl shadow-sm overflow-hidden flex flex-col">
                {/* Top Real Hostel Photo */}
                <div className="relative h-[220px] sm:h-[268px] shrink-0 overflow-hidden bg-[#E8EBE7]">
                  <ResilientImage
                    src={current.hostelImage}
                    alt={current.hostelImageAlt}
                    fallbackTitle={current.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                  {/* Top Position & Flip Cue */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 sm:top-4 sm:left-5 sm:right-5 flex items-center justify-between gap-2 text-xs text-white/95">
                    <span className="font-mono tabular-nums bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-md shrink-0">
                      {safeIndex + 1} / {albergs.length}
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-md font-medium whitespace-nowrap truncate">
                      <RotateCw className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Clica per girar</span>
                    </span>
                  </div>

                  {/* Bottom Overlay Title on Scrim */}
                  <div className="absolute bottom-3.5 left-4 right-4 sm:bottom-4 sm:left-5 sm:right-5 text-white">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-white/85">
                      <span>{getAlbergTimeGroupLabel(current, sortMode)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{current.comarca}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{current.altitudeM} m</span>
                    </div>
                    <h2 className="font-serif text-xl sm:text-[26px] leading-tight font-semibold mt-1">
                      {current.name}
                    </h2>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3.5">
                    {/* Car vs Public Transport Two-Column Metrics */}
                    <div className="grid grid-cols-2 gap-3 pb-3.5 border-b border-[#ECEEE9]">
                      <div className="min-w-0">
                        <p className="text-xs text-[#555F58]">Temps en cotxe</p>
                        <p
                          className={`font-mono tabular-nums text-base sm:text-lg font-semibold mt-0.5 ${
                            sortMode === 'carTime' ? 'text-[#1B4D3E]' : 'text-[#171C18]'
                          }`}
                        >
                          {current.carDurationShort}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-[#555F58]">Transport públic</p>
                        <p
                          className={`font-mono tabular-nums text-base sm:text-lg font-semibold mt-0.5 ${
                            sortMode === 'publicTransport' ? 'text-[#1B4D3E]' : 'text-[#171C18]'
                          }`}
                        >
                          {current.publicTransportDurationShort}
                        </p>
                      </div>
                    </div>

                    {/* Full Public Transport Route */}
                    <div>
                      <p className="text-xs text-[#555F58]">Ruta en transport públic</p>
                      <p className="text-sm text-[#242B26] leading-relaxed mt-1">
                        {current.publicTransportDisplay}
                      </p>
                    </div>

                    {/* Quick Teaser of Green Surroundings */}
                    <div>
                      <p className="text-xs text-[#555F58]">Entorn verd proper (clica per girar)</p>
                      <p className="text-sm font-medium text-[#1B4D3E] mt-0.5">
                        {current.hikingTitle} — {current.environmentTag}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#F1F5F2] px-3 py-2.5">
                      <p className="text-xs text-[#555F58]">
                        {current.settingType ?? 'Escapada natural'}
                      </p>
                      <p className="text-[11px] font-semibold text-[#1B4D3E] mt-1">
                        Accés i activitats sense cotxe
                      </p>
                      <p className="text-sm text-[#242B26] leading-relaxed mt-0.5 line-clamp-3">
                        {current.nearbyWithoutCar ??
                          'Consulteu la xarxa de bus i tren local abans de sortir. Molts centres naturals, pobles i serveis tenen connexions pròximes a peu o mitjançant transport públic.'}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Action Row */}
                  <div className="pt-3.5 border-t border-[#ECEEE9] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePick(current.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] ${
                          isPicked
                            ? 'bg-[#1B4D3E] text-white border-[#1B4D3E] hover:bg-[#143B2F]'
                            : 'bg-white text-[#171C18] border-[#D4D8D2] hover:border-[#1B4D3E] hover:text-[#1B4D3E]'
                        }`}
                      >
                        <Bookmark
                          className="w-3.5 h-3.5"
                          fill={isPicked ? 'currentColor' : 'none'}
                        />
                        {pickButtonLabel}
                      </button>

                      {scoreSummary && scoreSummary.totalPoints > 0 && (
                        <span className="text-xs text-[#555F58] font-mono tabular-nums truncate">
                          {scoreSummary.totalPoints} pts
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={getMapsDirectionsUrl(current)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#1B4D3E] hover:bg-[#EEF4F1] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded-lg"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        Ruta Maps
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetail(current);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#171C18] hover:text-[#1B4D3E] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded-lg"
                      >
                        <Expand className="w-3.5 h-3.5" />
                        Fitxa
                      </button>
                    </div>
                  </div>
                </div>
              </article>

              {/* BACK FACE: ENTORN VERD I SENDERISME */}
              <article className="flip-card-face flip-card-back col-start-1 row-start-1 bg-white border border-[#1B4D3E]/35 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                {/* Real Green Environment Photo */}
                <div className="relative h-[220px] sm:h-[268px] shrink-0 overflow-hidden bg-[#1B3A2F]">
                  <ResilientImage
                    src={current.natureImage}
                    alt={current.natureImageAlt}
                    fallbackTitle={current.hikingTitle}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                  <div className="absolute top-3.5 left-3.5 right-3.5 sm:top-4 sm:left-5 sm:right-5 flex items-center justify-between gap-2 text-xs text-white/95">
                    <span className="bg-[#1B4D3E]/90 backdrop-blur-xs px-2.5 py-1 rounded-md font-medium whitespace-nowrap">
                      Entorn verd
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-md font-medium whitespace-nowrap">
                      <RotateCw className="w-3.5 h-3.5 shrink-0" />
                      Tornar a l&apos;alberg
                    </span>
                  </div>

                  <div className="absolute bottom-3.5 left-4 right-4 sm:bottom-4 sm:left-5 sm:right-5 text-white">
                    <div className="flex items-center gap-2 text-xs text-white/85">
                      <span className="truncate">{current.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums shrink-0">
                        {current.carDurationShort}
                      </span>
                    </div>
                    <h2 className="font-serif text-xl sm:text-[25px] leading-tight font-semibold mt-1">
                      {current.hikingTitle}
                    </h2>
                  </div>
                </div>

                {/* Nature & Hiking Details */}
                <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3.5">
                    <div>
                      <p className="text-xs text-[#555F58]">Senderisme i muntanya propers</p>
                      <p className="text-sm sm:text-[15px] text-[#171C18] leading-relaxed mt-1">
                        {current.hikingDisplay}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#ECEEE9]">
                      <p className="text-xs text-[#555F58] mb-1">Punts destacats</p>
                      <p className="text-sm font-medium text-[#1B4D3E]">
                        {current.highlights.join(' · ')}
                      </p>
                    </div>

                    <div className="pt-1">
                      <TopographicProfile
                        points={current.terrainProfile}
                        altitudeM={current.altitudeM}
                        label={current.environmentTag}
                      />
                    </div>
                  </div>

                  {/* Bottom Action Row */}
                  <div className="pt-3.5 border-t border-[#ECEEE9] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePick(current.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] ${
                        isPicked
                          ? 'bg-[#1B4D3E] text-white border-[#1B4D3E] hover:bg-[#143B2F]'
                          : 'bg-white text-[#171C18] border-[#D4D8D2] hover:border-[#1B4D3E] hover:text-[#1B4D3E]'
                      }`}
                    >
                      <Bookmark
                        className="w-3.5 h-3.5"
                        fill={isPicked ? 'currentColor' : 'none'}
                      />
                      {pickButtonLabel}
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={getMapsDirectionsUrl(current)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#1B4D3E] hover:bg-[#EEF4F1] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded-lg"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        Ruta Maps
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetail(current);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#171C18] hover:text-[#1B4D3E] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded-lg"
                      >
                        <Expand className="w-3.5 h-3.5" />
                        Fitxa
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>

        {/* Right Arrow Button (Desktop Only) */}
        <button
          type="button"
          onClick={goNext}
          disabled={safeIndex === albergs.length - 1}
          aria-label="Següent alberg"
          className="hidden xl:flex z-20 shrink-0 w-11 h-11 rounded-full bg-white border border-[#D4D8D2] text-[#171C18] items-center justify-center shadow-sm transition-all duration-150 hover:border-[#1B4D3E] hover:text-[#1B4D3E] disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        {/* Peeking Next Card (Desktop) */}
        <div className="hidden xl:block w-[260px] shrink-0">
          {nextAlberg ? (
            <button
              type="button"
              onClick={goNext}
              className="group w-full text-left bg-white border border-[#E2E4DF] rounded-2xl overflow-hidden opacity-55 hover:opacity-85 transition-all duration-200 scale-[0.94] hover:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
              aria-label={`Anar al següent alberg: ${nextAlberg.name}`}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#E8EBE7]">
                <ResilientImage
                  src={nextAlberg.hostelImage}
                  alt={nextAlberg.hostelImageAlt}
                  fallbackTitle={nextAlberg.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                  <div className="font-mono tabular-nums text-xs text-white/95">
                    {peekTimeLabel(nextAlberg)}
                  </div>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-[#555F58] truncate">{nextAlberg.comarca}</p>
                <h3 className="font-serif text-base font-semibold text-[#171C18] truncate mt-0.5">
                  {nextAlberg.name}
                </h3>
                <p className="text-xs text-[#555F58] truncate mt-1.5">{nextAlberg.hikingTitle}</p>
              </div>
            </button>
          ) : (
            <div className="h-[340px]" aria-hidden="true" />
          )}
        </div>
      </div>
    </section>
  );
}
