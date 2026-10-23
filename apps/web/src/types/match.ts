import { Team } from "./team";
export type Match = {
    id: number;
    homeTeam: Team;
    awayTeam: Team;
    homeScore: number | null;
    awayScore: number | null;
    utcDate: string;
    status: string;
    matchday: number | null;
    //para las bets
    homeOdds: number | null;
    drawOdds: number | null;
    awayOdds: number | null;
};