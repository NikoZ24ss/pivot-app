export function stripLeadingVs(text: string | null | undefined) {
  if (!text) return '';
  return text.replace(/^\s*vs\.?\s+/i, '');
}

// A blank opponent is a valid, intentional case (a casual watch party with
// no specific opponent) — fall back to just the team name, no dangling "vs".
export function formatMatchup(team: string, opponent: string | null | undefined) {
  const opponentLabel = stripLeadingVs(opponent);
  return opponentLabel ? `${team} vs ${opponentLabel}` : team;
}
