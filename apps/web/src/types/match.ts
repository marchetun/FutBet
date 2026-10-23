import { Team } from "./team";
import { Odds } from "./odds";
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
    odds : Odds;
};