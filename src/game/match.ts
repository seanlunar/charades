/** A player's turn: one minute by default, three at most. */
export const ROUND_SECONDS = [60, 120, 180];

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export type Mode = 'describe' | 'act';
export type Answer = { id: string; correct: boolean };
export type Team = { name: string; scores: number[] };

/** With no teams it is quick play: one round at a time and no final screen. */
export type Match = { deckId: string; mode: Mode; seconds: number; rounds: number; teams: Team[]; turn: number };

export const score = (answers: Answer[]) => answers.filter((a) => a.correct).length;
export const total = (team: Team) => team.scores.reduce((a, b) => a + b, 0);

export const currentTeam = (m: Match): Team | undefined => (m.teams.length ? m.teams[m.turn % m.teams.length] : undefined);
export const currentRound = (m: Match) => (m.teams.length ? Math.floor(m.turn / m.teams.length) + 1 : m.turn + 1);
export const isLastTurn = (m: Match) => m.teams.length > 0 && m.turn >= m.teams.length * m.rounds - 1;

/** Saves the current team's points and moves to the next turn. */
export function finishTurn(m: Match, answers: Answer[]): Match {
  const teams = m.teams.map((t, i) => (i === m.turn % m.teams.length ? { ...t, scores: [...t.scores, score(answers)] } : t));
  return { ...m, teams, turn: m.turn + 1 };
}

export function ranking(teams: Team[]): { team: Team; points: number; place: number }[] {
  const points = teams.map(total);
  return teams
    .map((team, i) => ({ team, points: points[i], place: 1 + points.filter((p) => p > points[i]).length }))
    .sort((a, b) => a.place - b.place);
}
