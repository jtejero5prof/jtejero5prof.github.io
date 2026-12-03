import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  MessageSquare,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { Alberg } from '../data/albergs';
import {
  FriendVote,
  MAX_FAVORITES,
  buildShareUrl,
  buildWhatsAppSummary,
  computeRankedScores,
  pointsForRank,
} from '../utils/shareState';

const ORDINALS = ['1r', '2n', '3r', '4t', '5è'];

interface ShareDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  albergs: Alberg[];
  myPicks: string[];
  myName: string;
  onMyNameChange: (name: string) => void;
  groupVotes: FriendVote[];
  onSaveMyVoteToGroup: () => void;
  onRemoveFriendVote: (friendName: string) => void;
  onTogglePick: (id: string) => void;
  onMovePick: (index: number, direction: -1 | 1) => void;
  onOpenDetail: (alberg: Alberg) => void;
}

export function ShareDrawerModal({
  isOpen,
  onClose,
  albergs,
  myPicks,
  myName,
  onMyNameChange,
  groupVotes,
  onSaveMyVoteToGroup,
  onRemoveFriendVote,
  onTogglePick,
  onMovePick,
  onOpenDetail,
}: ShareDrawerModalProps) {
  const [copiedMode, setCopiedMode] = useState<'link' | 'whatsapp' | null>(null);
  const [voteSavedNotice, setVoteSavedNotice] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const byId = new Map(albergs.map((a) => [a.id, a]));
  const pickedAlbergs = myPicks
    .slice(0, MAX_FAVORITES)
    .map((id) => byId.get(id))
    .filter((a): a is Alberg => Boolean(a));

  const scores = computeRankedScores(groupVotes);
  const ranked = Array.from(scores.values())
    .map((summary) => ({ alberg: byId.get(summary.albergId), summary }))
    .filter((entry): entry is { alberg: Alberg; summary: typeof entry.summary } =>
      Boolean(entry.alberg)
    )
    .sort((a, b) => {
      if (b.summary.totalPoints !== a.summary.totalPoints) {
        return b.summary.totalPoints - a.summary.totalPoints;
      }
      if (b.summary.voters.length !== a.summary.voters.length) {
        return b.summary.voters.length - a.summary.voters.length;
      }
      return a.alberg.carTimeMinutes - b.alberg.carTimeMinutes;
    });

  const shareUrl = buildShareUrl(groupVotes, myPicks, myName);

  const copyText = async (text: string, mode: 'link' | 'whatsapp') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(null), 2400);
  };

  const handleSaveVote = (e: React.FormEvent) => {
    e.preventDefault();
    if (myPicks.length === 0) return;
    onSaveMyVoteToGroup();
    setVoteSavedNotice(true);
    setTimeout(() => setVoteSavedNotice(false), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full bg-white border-l border-[#E2E4DF] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#ECEEE9] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="share-drawer-title" className="font-serif text-xl font-semibold text-[#171C18]">
              Votació i Top 1–5 de la família
            </h2>
            <p className="text-xs text-[#555F58] mt-0.5">
              Sense registre ni login — el 1r suma 5 punts, el 2n suma 4... fins al 5è (1 punt).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tancar panell de votació"
            className="w-10 h-10 rounded-lg border border-[#E2E4DF] text-[#171C18] flex items-center justify-center shrink-0 hover:bg-[#F6F6F3] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Step 1: My Ordered Top 1-5 Preferences */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-[#171C18]">
                1. Ordena els teus preferits (de l&apos;1 al 5)
              </h3>
              <span className="font-mono tabular-nums text-xs text-[#555F58]">
                {pickedAlbergs.length} / {MAX_FAVORITES}
              </span>
            </div>

            {pickedAlbergs.length === 0 ? (
              <p className="text-sm text-[#555F58] bg-[#F6F6F3] rounded-xl p-4">
                Encara no has triat cap alberg. Marca fins a 5 albergs i aquí podràs ordenar-los
                per preferència del 1r al 5è.
              </p>
            ) : (
              <ol className="divide-y divide-[#ECEEE9] border border-[#E2E4DF] rounded-xl overflow-hidden">
                {pickedAlbergs.map((a, idx) => (
                  <li
                    key={a.id}
                    className="px-3.5 py-3 flex items-center justify-between gap-2.5 bg-white"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#EEF4F1] text-[#1B4D3E] flex flex-col items-center justify-center shrink-0">
                        <span className="font-mono tabular-nums text-xs font-bold leading-none">
                          {ORDINALS[idx]}
                        </span>
                        <span className="font-mono tabular-nums text-[10px] leading-none mt-0.5 opacity-80">
                          {pointsForRank(idx)}p
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenDetail(a)}
                        className="text-left min-w-0 hover:text-[#1B4D3E] transition-colors"
                      >
                        <div className="text-sm font-medium text-[#171C18] truncate">{a.name}</div>
                        <div className="text-xs text-[#555F58] font-mono tabular-nums mt-0.5">
                          {a.carDurationShort} cotxe · {a.publicTransportDurationShort} transport
                        </div>
                      </button>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onMovePick(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Pujar ${a.name} a la posició ${idx}`}
                        title="Pujar preferència"
                        className="p-1.5 rounded-md text-[#555F58] hover:text-[#1B4D3E] hover:bg-[#F6F6F3] disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMovePick(idx, 1)}
                        disabled={idx === pickedAlbergs.length - 1}
                        aria-label={`Baixar ${a.name} a la posició ${idx + 2}`}
                        title="Baixar preferència"
                        className="p-1.5 rounded-md text-[#555F58] hover:text-[#1B4D3E] hover:bg-[#F6F6F3] disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onTogglePick(a.id)}
                        aria-label={`Treure ${a.name}`}
                        title="Treure"
                        className="p-1.5 rounded-md text-[#6A756E] hover:text-red-700 hover:bg-red-50 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {/* Add My Ranked Vote to Family Tally */}
            <form onSubmit={handleSaveVote} className="pt-2 space-y-2.5">
              <label htmlFor="friend-name-input" className="block text-xs font-medium text-[#555F58]">
                El teu nom (per sumar el teu Top 1–5 al recompte de la família)
              </label>
              <div className="flex gap-2">
                <input
                  id="friend-name-input"
                  type="text"
                  value={myName}
                  onChange={(e) => onMyNameChange(e.target.value)}
                  placeholder="Ex: Marta, Pau, Laia..."
                  maxLength={28}
                  className="flex-1 min-w-0 px-3.5 py-2 text-sm bg-white border border-[#D4D8D2] rounded-lg text-[#171C18] placeholder:text-[#8D9690] focus:outline-none focus:border-[#1B4D3E] focus:ring-2 focus:ring-[#1B4D3E]/20"
                />
                <button
                  type="submit"
                  disabled={pickedAlbergs.length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Desar vot
                </button>
              </div>
              {voteSavedNotice && (
                <p className="text-xs font-medium text-[#1B4D3E]">
                  Top 1–5 desat al rànquing. Ara copia l&apos;enllaç i envia&apos;l a la família!
                </p>
              )}
            </form>
          </section>

          {/* Step 2: Weighted Family Consensus Leaderboard */}
          <section className="pt-6 border-t border-[#ECEEE9] space-y-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-[#171C18]">
                2. Rànquing de la família (per punts)
              </h3>
              <span className="font-mono tabular-nums text-xs text-[#555F58]">
                {groupVotes.length} {groupVotes.length === 1 ? 'participant' : 'participants'}
              </span>
            </div>

            {ranked.length === 0 ? (
              <p className="text-sm text-[#555F58]">
                Encara no hi ha vots desats. Ordena el teu Top 1–5, escriu el teu nom i prem
                &laquo;Desar vot&raquo;.
              </p>
            ) : (
              <>
                <ol className="space-y-2.5">
                  {ranked.map(({ alberg, summary }, index) => {
                    const maxPoints = ranked[0].summary.totalPoints;
                    const pct = Math.round((summary.totalPoints / Math.max(maxPoints, 1)) * 100);
                    return (
                      <li
                        key={alberg.id}
                        className="p-3.5 bg-[#FAFAF8] border border-[#E7EAE5] rounded-xl space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => onOpenDetail(alberg)}
                            className="text-left min-w-0 hover:text-[#1B4D3E] transition-colors"
                          >
                            <span className="font-mono tabular-nums text-xs text-[#555F58] mr-1.5">
                              {index + 1}.
                            </span>
                            <span className="text-sm font-semibold text-[#171C18]">
                              {alberg.name}
                            </span>
                          </button>
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#1B4D3E] whitespace-nowrap shrink-0">
                            {summary.totalPoints} pts
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#E6EAE6] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1B4D3E] rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#555F58] gap-2">
                          <span className="truncate">
                            {summary.voters.map((v) => `${v.name} (#${v.rank})`).join(', ')}
                          </span>
                          <span className="font-mono tabular-nums shrink-0">
                            {alberg.carDurationShort}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>

                {/* Participant list with remove action */}
                <div className="pt-3">
                  <p className="text-xs text-[#555F58] mb-2">Familiars que han votat</p>
                  <div className="divide-y divide-[#ECEEE9] border border-[#E7EAE5] rounded-xl overflow-hidden">
                    {groupVotes.map((v) => (
                      <div
                        key={v.name}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs bg-white"
                      >
                        <span className="font-medium text-[#171C18] truncate">
                          {v.name}{' '}
                          <span className="font-normal text-[#555F58]">
                            (Top {v.picks.length})
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveFriendVote(v.name)}
                          aria-label={`Eliminar vot de ${v.name}`}
                          className="p-1.5 text-[#6A756E] hover:text-red-700 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>

        {/* Sticky Footer Share Actions */}
        <div className="p-5 border-t border-[#ECEEE9] bg-[#FAFAF8] space-y-2.5 shrink-0">
          <button
            type="button"
            onClick={() => copyText(shareUrl, 'link')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
          >
            {copiedMode === 'link' ? (
              <>
                <Check className="w-4 h-4" />
                Enllaç copiat al porta-retalls
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copiar enllaç per compartir amb la família
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              copyText(
                buildWhatsAppSummary(albergs, groupVotes, myPicks, myName, shareUrl),
                'whatsapp'
              )
            }
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#171C18] bg-white border border-[#D4D8D2] hover:border-[#1B4D3E] hover:text-[#1B4D3E] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
          >
            {copiedMode === 'whatsapp' ? (
              <>
                <Check className="w-4 h-4 text-[#1B4D3E]" />
                Resum copiat per enganxar a WhatsApp
              </>
            ) : (
              <>
                <MessageSquare className="w-4 h-4" />
                Copiar resum per WhatsApp
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
