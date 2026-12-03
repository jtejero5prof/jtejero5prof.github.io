import { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, Search, SlidersHorizontal, GalleryHorizontalEnd, X } from 'lucide-react';
import {
  ALBERGS,
  Alberg,
  SortMode,
  TIME_GROUPS,
  TimeGroupId,
  sortAlbergs,
} from './data/albergs';
import { AlbergCarousel } from './components/AlbergCarousel';
import { AlbergGrid } from './components/AlbergGrid';
import { AlbergDetailModal } from './components/AlbergDetailModal';
import { ComparatorView } from './components/ComparatorView';
import { ShareDrawerModal } from './components/ShareDrawerModal';
import {
  FriendVote,
  MAX_FAVORITES,
  buildShareUrl,
  computeRankedScores,
  loadInitialShareState,
  persistLocalState,
} from './utils/shareState';

type ViewMode = 'carrusel' | 'graella' | 'comparador';

export default function App() {
  const validIds = useMemo(() => new Set(ALBERGS.map((a) => a.id)), []);
  const initialShare = useMemo(() => loadInitialShareState(validIds), [validIds]);

  const [selectedGroup, setSelectedGroup] = useState<TimeGroupId | 'tots'>('tots');
  const [sortMode, setSortMode] = useState<SortMode>('carTime');
  const [viewMode, setViewMode] = useState<ViewMode>('carrusel');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const [detailAlberg, setDetailAlberg] = useState<Alberg | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  const [myPicks, setMyPicks] = useState<string[]>(initialShare.myPicks);
  const [myName, setMyName] = useState<string>(initialShare.myName);
  const [groupVotes, setGroupVotes] = useState<FriendVote[]>(initialShare.groupVotes);
  const [showSharedNotice, setShowSharedNotice] = useState(initialShare.cameFromSharedLink);
  const [maxPicksNotice, setMaxPicksNotice] = useState(false);

  useEffect(() => {
    persistLocalState(myPicks, myName, groupVotes);
  }, [myPicks, myName, groupVotes]);

  const filteredAlbergs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const subset = ALBERGS.filter((a) => {
      if (selectedGroup !== 'tots' && a.groupId !== selectedGroup) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.comarca.toLowerCase().includes(q) ||
        a.hikingDisplay.toLowerCase().includes(q) ||
        a.publicTransportDisplay.toLowerCase().includes(q)
      );
    });
    return sortAlbergs(subset, sortMode);
  }, [selectedGroup, sortMode, searchQuery]);

  useEffect(() => {
    setActiveIndex(0);
  }, [selectedGroup, sortMode, searchQuery]);

  const scores = useMemo(() => computeRankedScores(groupVotes), [groupVotes]);

  const handleTogglePick = (id: string) => {
    setMyPicks((prev) => {
      if (prev.includes(id)) {
        setMaxPicksNotice(false);
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= MAX_FAVORITES) {
        setMaxPicksNotice(true);
        setShareOpen(true);
        return prev;
      }
      setMaxPicksNotice(false);
      return [...prev, id];
    });
  };

  const handleMovePick = (index: number, direction: -1 | 1) => {
    setMyPicks((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const handleSaveMyVoteToGroup = () => {
    if (myPicks.length === 0) return;
    const cleanName = myName.trim() || `Familiar ${groupVotes.length + 1}`;
    setMyName(cleanName);
    setGroupVotes((prev) => {
      const next = prev.filter((v) => v.name.toLowerCase() !== cleanName.toLowerCase());
      const updated = [...next, { name: cleanName, picks: [...myPicks] }];
      try {
        const nextUrl = buildShareUrl(updated, myPicks, cleanName);
        window.history.replaceState(null, '', nextUrl);
      } catch {
        // ignore history error
      }
      return updated;
    });
  };

  const handleRemoveFriendVote = (friendName: string) => {
    setGroupVotes((prev) => {
      const updated = prev.filter((v) => v.name !== friendName);
      try {
        const nextUrl = buildShareUrl(updated, myPicks, myName);
        window.history.replaceState(null, '', nextUrl);
      } catch {
        // ignore history error
      }
      return updated;
    });
  };

  const handleNavGroup = (group: TimeGroupId) => {
    setSelectedGroup(group);
    if (viewMode === 'comparador') {
      setViewMode('carrusel');
    }
  };

  const totalActionCount = myPicks.length;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#F6F6F3] text-[#171C18]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F6F6F3]/95 backdrop-blur-xs border-b border-[#E2E4DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 md:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#inici"
            onClick={(e) => {
              e.preventDefault();
              setSelectedGroup('tots');
              setViewMode('carrusel');
              setSearchQuery('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#171C18] whitespace-nowrap shrink-0"
          >
            Rutes Xanascat
          </a>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="Navegació principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#555F58]"
          >
            <button
              type="button"
              onClick={() => handleNavGroup('grup-1')}
              className={`hover:text-[#171C18] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                viewMode !== 'comparador' && selectedGroup === 'grup-1'
                  ? 'text-[#1B4D3E] border-[#1B4D3E]'
                  : 'border-transparent'
              }`}
            >
              Menys d&apos;1 h
            </button>
            <button
              type="button"
              onClick={() => handleNavGroup('grup-2')}
              className={`hover:text-[#171C18] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                viewMode !== 'comparador' && selectedGroup === 'grup-2'
                  ? 'text-[#1B4D3E] border-[#1B4D3E]'
                  : 'border-transparent'
              }`}
            >
              Entre 1 i 2 h
            </button>
            <button
              type="button"
              onClick={() => handleNavGroup('grup-3')}
              className={`hover:text-[#171C18] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                viewMode !== 'comparador' && selectedGroup === 'grup-3'
                  ? 'text-[#1B4D3E] border-[#1B4D3E]'
                  : 'border-transparent'
              }`}
            >
              Més de 2 h
            </button>
            <button
              type="button"
              onClick={() => setViewMode('comparador')}
              className={`hover:text-[#171C18] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                viewMode === 'comparador'
                  ? 'text-[#1B4D3E] border-[#1B4D3E]'
                  : 'border-transparent'
              }`}
            >
              Comparador
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA Button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
            >
              {totalActionCount > 0
                ? `El meu Top (${totalActionCount}/5)`
                : groupVotes.length > 0
                  ? `Votació família (${groupVotes.length})`
                  : 'Compartir selecció'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="inici" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Shared Link Banner */}
        {showSharedNotice && groupVotes.length > 0 && (
          <div className="bg-white border border-[#B9D1C7] rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm text-[#171C18]">
              <span className="font-semibold text-[#1B4D3E]">Votació de la família carregada</span>
              <span className="text-[#555F58] mx-2" aria-hidden="true">·</span>
              <span>
                Vots de {groupVotes.map((v) => v.name).join(', ')}. Tria i ordena el teu Top 1–5
                sense registre.
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="text-xs font-semibold text-[#1B4D3E] hover:underline whitespace-nowrap"
              >
                Veure rànquing
              </button>
              <button
                type="button"
                onClick={() => setShowSharedNotice(false)}
                aria-label="Tancar avís"
                className="p-1 text-[#555F58] hover:text-[#171C18]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Max 5 favorites gentle notice */}
        {maxPicksNotice && (
          <div className="bg-white border border-[#D4D8D2] rounded-xl px-5 py-3 flex items-center justify-between gap-3 text-sm text-[#171C18]">
            <span>
              Ja tens 5 albergs seleccionats. Treu-ne un o reordena el teu Top 1–5 al panell lateral.
            </span>
            <button
              type="button"
              onClick={() => setMaxPicksNotice(false)}
              aria-label="Tancar avís"
              className="p-1 text-[#555F58] hover:text-[#171C18]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Editorial Title + Compact Intro */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2">
          <div className="max-w-2xl">
            <p className="text-xs text-[#555F58]">
              21 albergs Xanascat · Ordenats per temps de trajecte · Sense registre
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#171C18] mt-1.5 leading-tight">
              Tria el proper alberg: vacances en família
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4B544E] mt-2 leading-relaxed">
              Filtra pel temps en cotxe, llisca entre albergs i clica cada targeta per girar-la i
              veure l&apos;entorn verd real. Selecciona i ordena els teus preferits de l&apos;1 al 5.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#6A756E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cerca alberg, muntanya o tren..."
              aria-label="Cercar alberg, comarca, ruta o transport"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DCE0DA] rounded-xl text-[#171C18] placeholder:text-[#848E87] focus:outline-none focus:border-[#1B4D3E] focus:ring-2 focus:ring-[#1B4D3E]/15"
            />
          </div>
        </section>

        {/* Time Group Selector + View Controls Toolbar */}
        <section
          aria-label="Selector de temps en cotxe i format de vista"
          className="space-y-3"
        >
          {/* 4-Column Interactive Time Band Selector */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {TIME_GROUPS.map((group) => {
              const active = selectedGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => {
                    setSelectedGroup(group.id);
                    if (viewMode === 'comparador') setViewMode('carrusel');
                  }}
                  className={`text-left px-4 py-3 rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] ${
                    active
                      ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                      : 'bg-white text-[#171C18] border-[#E2E4DF] hover:border-[#A8B4AC]'
                  }`}
                >
                  <div className="text-sm font-semibold truncate">{group.label}</div>
                  <div
                    className={`font-mono tabular-nums text-xs mt-0.5 truncate ${
                      active ? 'text-white/80' : 'text-[#555F58]'
                    }`}
                  >
                    {group.rangeDescription}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Secondary Utility Row: Sort (Cotxe vs Transport públic) + View Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[#555F58]">
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>Ordenar per:</span>
              <div className="inline-flex items-center gap-1 p-0.5 bg-[#EAECE8] rounded-lg">
                <button
                  type="button"
                  onClick={() => setSortMode('carTime')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    sortMode === 'carTime'
                      ? 'bg-white text-[#171C18] shadow-xs'
                      : 'text-[#555F58] hover:text-[#171C18]'
                  }`}
                >
                  Temps en cotxe
                </button>
                <button
                  type="button"
                  onClick={() => setSortMode('publicTransport')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    sortMode === 'publicTransport'
                      ? 'bg-white text-[#171C18] shadow-xs'
                      : 'text-[#555F58] hover:text-[#171C18]'
                  }`}
                >
                  Transport públic
                </button>
              </div>
              <span className="hidden sm:inline text-[#848E87]" aria-hidden="true">·</span>
              <span className="hidden sm:inline font-mono tabular-nums">
                {filteredAlbergs.length}{' '}
                {filteredAlbergs.length === 1 ? 'alberg' : 'albergs'}
              </span>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#EAECE8] rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('carrusel')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'carrusel'
                    ? 'bg-white text-[#171C18] shadow-xs'
                    : 'text-[#555F58] hover:text-[#171C18]'
                }`}
              >
                <GalleryHorizontalEnd className="w-3.5 h-3.5" />
                Carrusel
              </button>
              <button
                type="button"
                onClick={() => setViewMode('graella')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'graella'
                    ? 'bg-white text-[#171C18] shadow-xs'
                    : 'text-[#555F58] hover:text-[#171C18]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Graella
              </button>
              <button
                type="button"
                onClick={() => setViewMode('comparador')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'comparador'
                    ? 'bg-white text-[#171C18] shadow-xs'
                    : 'text-[#555F58] hover:text-[#171C18]'
                }`}
              >
                Comparador
              </button>
            </div>
          </div>
        </section>

        {/* Active View Area */}
        <div className="pt-1">
          {viewMode === 'carrusel' && (
            <AlbergCarousel
              albergs={filteredAlbergs}
              activeIndex={activeIndex}
              onActiveIndexChange={setActiveIndex}
              sortMode={sortMode}
              myPicks={myPicks}
              onTogglePick={handleTogglePick}
              onOpenDetail={setDetailAlberg}
              scores={scores}
            />
          )}

          {viewMode === 'graella' && (
            <AlbergGrid
              albergs={filteredAlbergs}
              myPicks={myPicks}
              onTogglePick={handleTogglePick}
              onOpenDetail={setDetailAlberg}
              scores={scores}
            />
          )}

          {viewMode === 'comparador' && (
            <ComparatorView
              albergs={filteredAlbergs}
              myPicks={myPicks}
              onTogglePick={handleTogglePick}
              onOpenDetail={setDetailAlberg}
              scores={scores}
              onOpenShareModal={() => setShareOpen(true)}
            />
          )}
        </div>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-12 border-t border-[#E2E4DF] bg-[#F6F6F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#555F58]">
          <p>
            Guia orientativa d&apos;albergs Xanascat per triar escapades en família sense registre.
          </p>
          <div className="flex items-center gap-5">
            <a
              href="https://xanascat.gencat.cat/ca/albergs/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#171C18] transition-colors whitespace-nowrap"
            >
              Web oficial Xanascat
            </a>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="hover:text-[#171C18] transition-colors whitespace-nowrap"
            >
              Compartir votació
            </button>
          </div>
        </div>
      </footer>

      {/* Expanded Hostel Detail Modal */}
      <AlbergDetailModal
        alberg={detailAlberg}
        onClose={() => setDetailAlberg(null)}
        pickRank={detailAlberg ? myPicks.indexOf(detailAlberg.id) : -1}
        totalPicksCount={myPicks.length}
        onTogglePick={handleTogglePick}
        scoreSummary={detailAlberg ? scores.get(detailAlberg.id) : undefined}
      />

      {/* Zero-Login Family Ranked Voting & Sharing Drawer */}
      <ShareDrawerModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        albergs={ALBERGS}
        myPicks={myPicks}
        myName={myName}
        onMyNameChange={setMyName}
        groupVotes={groupVotes}
        onSaveMyVoteToGroup={handleSaveMyVoteToGroup}
        onRemoveFriendVote={handleRemoveFriendVote}
        onTogglePick={handleTogglePick}
        onMovePick={handleMovePick}
        onOpenDetail={(alberg) => {
          setShareOpen(false);
          setDetailAlberg(alberg);
        }}
      />
    </div>
  );
}
