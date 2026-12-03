import { useState } from 'react';
import { Bookmark, ExternalLink, Navigation } from 'lucide-react';
import {
  Alberg,
  SortMode,
  getAlbergTimeGroupLabel,
  getMapsDirectionsUrl,
} from '../data/albergs';
import { AlbergScoreSummary } from '../utils/shareState';

interface ComparatorViewProps {
  albergs: Alberg[];
  sortMode: SortMode;
  myPicks: string[];
  onTogglePick: (id: string) => void;
  onOpenDetail: (alberg: Alberg) => void;
  scores: Map<string, AlbergScoreSummary>;
  onOpenShareModal: () => void;
}

export function ComparatorView({
  albergs,
  sortMode,
  myPicks,
  onTogglePick,
  onOpenDetail,
  scores,
  onOpenShareModal,
}: ComparatorViewProps) {
  const [onlySelectedOrVoted, setOnlySelectedOrVoted] = useState(false);

  const displayed = onlySelectedOrVoted
    ? albergs.filter((a) => myPicks.includes(a.id) || (scores.get(a.id)?.totalPoints || 0) > 0)
    : albergs;

  return (
    <section aria-label="Comparador complet d'albergs Xanascat" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#171C18]">
            Taula comparativa d&apos;albergs
          </h2>
          <p className="text-sm text-[#555F58] mt-1">
            Compara temps en cotxe, transport públic, rutes a Maps i punts del Top 1–5 de la família.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-[#EAECE8] rounded-lg">
            <button
              type="button"
              onClick={() => setOnlySelectedOrVoted(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                !onlySelectedOrVoted
                  ? 'bg-white text-[#171C18] shadow-xs'
                  : 'text-[#555F58] hover:text-[#171C18]'
              }`}
            >
              Tots ({albergs.length})
            </button>
            <button
              type="button"
              onClick={() => setOnlySelectedOrVoted(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                onlySelectedOrVoted
                  ? 'bg-white text-[#171C18] shadow-xs'
                  : 'text-[#555F58] hover:text-[#171C18]'
              }`}
            >
              Seleccionats i votats
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenShareModal}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
          >
            Ordenar Top 1–5
          </button>
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="bg-white border border-[#E2E4DF] rounded-2xl p-10 text-center">
          <p className="font-serif text-lg text-[#171C18]">
            Encara no hi ha cap alberg seleccionat o votat en aquest filtre.
          </p>
          <p className="text-sm text-[#555F58] mt-1.5">
            Marca fins a 5 albergs preferits o mostra tota la llista per comparar els 21 albergs.
          </p>
          <button
            type="button"
            onClick={() => setOnlySelectedOrVoted(false)}
            className="mt-4 px-4 py-2 text-xs font-semibold text-[#1B4D3E] border border-[#1B4D3E] rounded-lg hover:bg-[#EEF4F1] transition-colors"
          >
            Mostrar tots els albergs
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E4DF] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-[#E2E4DF] bg-[#FAFAF8] text-xs font-semibold text-[#555F58]">
                  <th className="py-3.5 px-4 w-16">Top 5</th>
                  <th className="py-3.5 px-4">Alberg</th>
                  <th className="py-3.5 px-4">Temps en cotxe</th>
                  <th className="py-3.5 px-4">Transport públic</th>
                  <th className="py-3.5 px-4">Senderisme i muntanya propers</th>
                  <th className="py-3.5 px-4 text-right">Família</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEE9] text-sm">
                {displayed.map((alberg) => {
                  const pickRank = myPicks.indexOf(alberg.id);
                  const isPicked = pickRank !== -1;
                  const scoreSummary = scores.get(alberg.id);

                  return (
                    <tr
                      key={alberg.id}
                      className="hover:bg-[#FAFAF8] transition-colors align-top"
                    >
                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => onTogglePick(alberg.id)}
                          aria-label={
                            isPicked
                              ? `Treure ${alberg.name} del Top 5 (actualment #${pickRank + 1})`
                              : `Afegir ${alberg.name} al Top 5`
                          }
                          className={`min-w-[40px] h-9 px-2 rounded-lg border flex items-center justify-center gap-1 text-xs font-mono font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] ${
                            isPicked
                              ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                              : 'bg-white text-[#555F58] border-[#D4D8D2] hover:border-[#1B4D3E] hover:text-[#1B4D3E]'
                          }`}
                        >
                          {isPicked ? (
                            `#${pickRank + 1}`
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="py-4 px-4 max-w-[230px]">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(alberg)}
                          className="text-left group focus-visible:outline-none"
                        >
                          <span className="font-serif font-semibold text-[#171C18] group-hover:text-[#1B4D3E] transition-colors inline-flex items-center gap-1.5">
                            {alberg.name}
                            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </span>
                        </button>
                        <div className="text-xs text-[#555F58] mt-0.5">
                          {alberg.comarca} · {getAlbergTimeGroupLabel(alberg, sortMode)}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono tabular-nums text-xs text-[#171C18] whitespace-nowrap">
                        <div className="font-semibold text-sm">{alberg.carDurationShort}</div>
                        <a
                          href={getMapsDirectionsUrl(alberg)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#1B4D3E] hover:underline mt-1.5"
                        >
                          <Navigation className="w-3 h-3" />
                          Ruta Maps
                        </a>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#2B332D] max-w-[240px] leading-relaxed">
                        <div className="font-mono tabular-nums font-semibold text-[#171C18]">
                          {alberg.publicTransportDurationShort}
                        </div>
                        <div className="text-[#555F58] mt-0.5">{alberg.publicTransportDisplay}</div>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#2B332D] max-w-[280px] leading-relaxed">
                        {alberg.hikingDisplay}
                      </td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        {scoreSummary && scoreSummary.totalPoints > 0 ? (
                          <div>
                            <span className="text-sm font-semibold text-[#1B4D3E]">
                              {scoreSummary.totalPoints} pts
                            </span>
                            <div className="text-[11px] font-sans text-[#555F58] max-w-[130px] truncate ml-auto">
                              {scoreSummary.voters.map((v) => `${v.name} (#${v.rank})`).join(', ')}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#8D9690]">0 pts</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
