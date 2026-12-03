import { Alberg } from '../data/albergs';

export const MAX_FAVORITES = 5;

/**
 * Points awarded by rank (index 0 = 1st choice -> 5 pts, index 4 = 5th choice -> 1 pt).
 */
export function pointsForRank(rankIndex: number): number {
  if (rankIndex < 0 || rankIndex >= MAX_FAVORITES) return 0;
  return MAX_FAVORITES - rankIndex;
}

export interface FriendVote {
  name: string;
  picks: string[]; // Ordered Top 1..5 preference list (index 0 = 1st choice)
}

export interface AlbergScoreSummary {
  albergId: string;
  totalPoints: number;
  voters: { name: string; rank: number; points: number }[];
}

export function computeRankedScores(votes: FriendVote[]): Map<string, AlbergScoreSummary> {
  const map = new Map<string, AlbergScoreSummary>();
  for (const vote of votes) {
    vote.picks.slice(0, MAX_FAVORITES).forEach((id, idx) => {
      const pts = pointsForRank(idx);
      const entry = map.get(id) || { albergId: id, totalPoints: 0, voters: [] };
      entry.totalPoints += pts;
      entry.voters.push({ name: vote.name, rank: idx + 1, points: pts });
      map.set(id, entry);
    });
  }
  return map;
}

const STORAGE_KEY_PICKS = 'xanascat_my_picks_v1';
const STORAGE_KEY_NAME = 'xanascat_my_name_v1';
const STORAGE_KEY_GROUP_VOTES = 'xanascat_group_votes_v1';

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeGroupVotes(votes: FriendVote[]): string {
  const compact = votes
    .filter((v) => v.name.trim() && v.picks.length > 0)
    .map((v) => [v.name.trim().slice(0, 28), v.picks.slice(0, MAX_FAVORITES)]);
  return toBase64Url(JSON.stringify(compact));
}

export function decodeGroupVotes(param: string, validIds: Set<string>): FriendVote[] {
  try {
    const raw = JSON.parse(fromBase64Url(param));
    if (!Array.isArray(raw)) return [];
    const results: FriendVote[] = [];
    for (const item of raw) {
      if (Array.isArray(item) && typeof item[0] === 'string' && Array.isArray(item[1])) {
        const cleanPicks = Array.from(
          new Set(item[1].filter((id): id is string => typeof id === 'string' && validIds.has(id)))
        ).slice(0, MAX_FAVORITES);
        if (item[0].trim() && cleanPicks.length > 0) {
          results.push({ name: item[0].trim().slice(0, 28), picks: cleanPicks });
        }
      }
    }
    return results;
  } catch {
    return [];
  }
}

export function loadInitialShareState(validIds: Set<string>): {
  myPicks: string[];
  myName: string;
  groupVotes: FriendVote[];
  cameFromSharedLink: boolean;
} {
  let cameFromSharedLink = false;
  let urlVotes: FriendVote[] = [];

  try {
    const params = new URLSearchParams(window.location.search);
    const gParam = params.get('g');
    if (gParam) {
      urlVotes = decodeGroupVotes(gParam, validIds);
      if (urlVotes.length > 0) {
        cameFromSharedLink = true;
      }
    } else {
      const picksParam = params.get('picks');
      const nomParam = params.get('nom');
      if (picksParam) {
        const parsed = picksParam
          .split(',')
          .map((s) => s.trim())
          .filter((id) => validIds.has(id))
          .slice(0, MAX_FAVORITES);
        if (parsed.length > 0) {
          cameFromSharedLink = true;
          urlVotes = [{ name: nomParam?.trim() || 'Familiar', picks: Array.from(new Set(parsed)) }];
        }
      }
    }
  } catch {
    // ignore malformed URL
  }

  let storedPicks: string[] = [];
  let storedName = '';
  let storedVotes: FriendVote[] = [];

  try {
    const rawPicks = localStorage.getItem(STORAGE_KEY_PICKS);
    if (rawPicks) {
      const parsed = JSON.parse(rawPicks);
      if (Array.isArray(parsed)) {
        storedPicks = parsed
          .filter((id): id is string => typeof id === 'string' && validIds.has(id))
          .slice(0, MAX_FAVORITES);
      }
    }
    storedName = localStorage.getItem(STORAGE_KEY_NAME) || '';
    const rawVotes = localStorage.getItem(STORAGE_KEY_GROUP_VOTES);
    if (rawVotes) {
      const parsed = JSON.parse(rawVotes);
      if (Array.isArray(parsed)) {
        storedVotes = parsed
          .filter(
            (v): v is FriendVote =>
              v && typeof v.name === 'string' && Array.isArray(v.picks) && v.picks.length > 0
          )
          .map((v) => ({ name: v.name, picks: v.picks.slice(0, MAX_FAVORITES) }));
      }
    }
  } catch {
    // ignore storage errors
  }

  const mergedMap = new Map<string, FriendVote>();
  for (const v of storedVotes) {
    mergedMap.set(v.name.toLowerCase(), v);
  }
  for (const v of urlVotes) {
    mergedMap.set(v.name.toLowerCase(), v);
  }

  return {
    myPicks: storedPicks,
    myName: storedName,
    groupVotes: Array.from(mergedMap.values()),
    cameFromSharedLink,
  };
}

export function persistLocalState(myPicks: string[], myName: string, groupVotes: FriendVote[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_PICKS, JSON.stringify(myPicks.slice(0, MAX_FAVORITES)));
    localStorage.setItem(STORAGE_KEY_NAME, myName);
    localStorage.setItem(STORAGE_KEY_GROUP_VOTES, JSON.stringify(groupVotes));
  } catch {
    // ignore storage errors
  }
}

export function buildShareUrl(votes: FriendVote[], fallbackPicks: string[], fallbackName: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  const effectiveVotes: FriendVote[] =
    votes.length > 0
      ? votes
      : fallbackPicks.length > 0
        ? [{ name: fallbackName.trim() || 'La meva proposta', picks: fallbackPicks.slice(0, MAX_FAVORITES) }]
        : [];

  if (effectiveVotes.length === 0) return base;
  return `${base}?g=${encodeGroupVotes(effectiveVotes)}`;
}

export function buildWhatsAppSummary(
  albergs: Alberg[],
  votes: FriendVote[],
  myPicks: string[],
  myName: string,
  shareUrl: string
): string {
  const byId = new Map(albergs.map((a) => [a.id, a]));
  const lines: string[] = [];

  if (votes.length > 1) {
    lines.push('Votació de la família (Top 1–5) — Albergs Xanascat:');
    const scores = computeRankedScores(votes);
    const ranked = Array.from(scores.values()).sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return b.voters.length - a.voters.length;
    });
    for (const item of ranked.slice(0, 6)) {
      const a = byId.get(item.albergId);
      if (!a) continue;
      const details = item.voters.map((v) => `${v.name} (#${v.rank})`).join(', ');
      lines.push(
        `• ${a.name} — ${item.totalPoints} pts (${details}) · ${a.carDurationShort} cotxe`
      );
    }
  } else {
    const picksToUse = myPicks.length > 0 ? myPicks : votes[0]?.picks || [];
    const author = myName.trim() || votes[0]?.name || 'La meva selecció';
    lines.push(`${author} — El meu Top ${picksToUse.length} d'albergs Xanascat per a la família:`);
    picksToUse.slice(0, MAX_FAVORITES).forEach((id, idx) => {
      const a = byId.get(id);
      if (!a) return;
      lines.push(
        `${idx + 1}r. ${a.name} (${pointsForRank(idx)} pts) — Cotxe: ${a.carDurationShort} | Transport públic: ${a.publicTransportDurationShort}`
      );
    });
  }

  lines.push('');
  lines.push(`Obre l'enllaç per veure les fitxes i ordenar el teu Top 1–5 (sense registre):`);
  lines.push(shareUrl);
  return lines.join('\n');
}
