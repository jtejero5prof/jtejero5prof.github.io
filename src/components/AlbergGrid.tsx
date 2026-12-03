import { useState } from 'react';
import { Bookmark, Navigation, RotateCw } from 'lucide-react';
import {
  Alberg,
  SortMode,
  getAlbergTimeGroupLabel,
  getMapsDirectionsUrl,
} from '../data/albergs';
import { AlbergScoreSummary, MAX_FAVORITES } from '../utils/shareState';
import { ResilientImage } from './ResilientImage';

interface AlbergGridProps {
  albergs: Alberg[];
  sortMode: SortMode;
  myPicks: string[];
  onTogglePick: (id: string) => void;
  onOpenDetail: (alberg: Alberg) => void;
  scores: Map<string, AlbergScoreSummary>;
}

export function AlbergGrid({
  albergs,
  sortMode,
  myPicks,
  onTogglePick,
  onOpenDetail,
  scores,
}: AlbergGridProps) {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  if (albergs.length === 0) {
    return (
      <div className="bg-white border border-[#E2E4DF] rounded-2xl p-12 text-center">
        <p className="font-serif text-xl text-[#171C18]">No s&apos;ha trobat cap alberg.</p>
        <p className="text-sm text-[#555F58] mt-2">
          Ajusta el rang de trajecte o la cerca per veure més opcions.
        </p>
      </div>
    );
  }

  const toggleCardFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {albergs.map((alberg) => {
        const pickRank = myPicks.indexOf(alberg.id);
        const isPicked = pickRank !== -1;
        const isFull = !isPicked && myPicks.length >= MAX_FAVORITES;
        const showNature = !!flippedIds[alberg.id];
        const scoreSummary = scores.get(alberg.id);

        return (
          <article
            key={alberg.id}
            onClick={() => onOpenDetail(alberg)}
            className="bg-white border border-[#E2E4DF] rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-colors duration-150 hover:border-[#1B4D3E]/50"
          >
            {/* Interactive Media Header with Quick Flip between Real Hostel & Real Green Environment */}
            <div className="relative aspect-[4/3] overflow-hidden bg-[#E8EBE7]">
              <ResilientImage
                src={showNature ? alberg.natureImage : alberg.hostelImage}
                alt={showNature ? alberg.natureImageAlt : alberg.hostelImageAlt}
                fallbackTitle={alberg.name}
                className="w-full h-full object-cover transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCardFlip(alberg.id);
                }}
                className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-black/55 hover:bg-black/75 backdrop-blur-xs rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {showNature ? "Veure l'alberg" : 'Veure entorn verd'}
              </button>

              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                <span className="font-mono tabular-nums text-xs font-semibold">
                  {alberg.carDurationShort} en cotxe
                </span>
                <span className="text-xs text-white/85 truncate">{alberg.comarca}</span>
              </div>
            </div>

            {/* Content */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#555F58]">
                  <span>{getAlbergTimeGroupLabel(alberg, sortMode)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Transport {alberg.publicTransportDurationShort}
                  </span>
                </div>

                <h3 className="font-serif text-lg font-semibold text-[#171C18] leading-snug mt-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDetail(alberg);
                    }}
                    className="text-left hover:text-[#1B4D3E] transition-colors focus-visible:outline-none focus-visible:underline"
                  >
                    {alberg.name}
                  </button>
                </h3>

                <p className="text-sm text-[#424B45] leading-relaxed mt-2 line-clamp-3">
                  {showNature ? alberg.hikingDisplay : alberg.hostelStyleNote}
                </p>

                {!showNature && (
                  <p className="text-xs text-[#1B4D3E] font-medium mt-2.5 line-clamp-1">
                    {alberg.settingType ?? 'Escapada natural'} · {alberg.hikingTitle}
                  </p>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-[#ECEEE9] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePick(alberg.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] ${
                      isPicked
                        ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                        : 'bg-white text-[#171C18] border-[#D4D8D2] hover:border-[#1B4D3E] hover:text-[#1B4D3E]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" fill={isPicked ? 'currentColor' : 'none'} />
                    {isPicked ? `Preferit #${pickRank + 1}` : isFull ? 'Top 5 ple' : 'Afegir'}
                  </button>
                  {scoreSummary && scoreSummary.totalPoints > 0 && (
                    <span className="font-mono tabular-nums text-xs text-[#555F58] truncate">
                      {scoreSummary.totalPoints} pts
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={getMapsDirectionsUrl(alberg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4D3E] hover:underline whitespace-nowrap shrink-0 py-1.5 px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Ruta
                  </a>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDetail(alberg);
                    }}
                    className="text-xs font-semibold text-[#171C18] hover:text-[#1B4D3E] hover:underline whitespace-nowrap shrink-0 py-1.5 px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded"
                  >
                    Fitxa
                  </button>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
