import type { Match } from "@/types/match";
import type { Standing } from "@/types/standings";

export function calculateStandings(matches: Match[]): Standing[] {

    const standings = new Map<string, Standing>();

    for (const match of matches) {

        // Obtenemos los datos del partido
        const homeTeamName = match.homeTeam;
        const awayTeamName = match.awayTeam;
        const homeScore = match.homeScore;
        const awayScore = match.awayScore;

        // Buscamos los equipos en el Map
        let homeTeam = standings.get(homeTeamName);
        let awayTeam = standings.get(awayTeamName);

        // Si el equipo local no existe, lo inicializamos
        if (!homeTeam) {
            homeTeam = {
                team: homeTeamName,
                played: 0,
                wins: 0,
                draws: 0,
                losses: 0,
                goalsFor: 0,
                goalsAgainst: 0,
                points: 0
            };

            standings.set(homeTeamName, homeTeam);
        }

        // Si el equipo visitante no existe, lo inicializamos
        if (!awayTeam) {
            awayTeam = {
                team: awayTeamName,
                played: 0,
                wins: 0,
                draws: 0,
                losses: 0,
                goalsFor: 0,
                goalsAgainst: 0,
                points: 0
            };

            standings.set(awayTeamName, awayTeam);
        }

        // Ambos equipos han jugado un partido
        homeTeam.played++;
        awayTeam.played++;

        // Actualizamos goles a favor y en contra
        homeTeam.goalsFor += homeScore;
        homeTeam.goalsAgainst += awayScore;

        awayTeam.goalsFor += awayScore;
        awayTeam.goalsAgainst += homeScore;

        // Distinguimos los tres posibles resultados
        if (homeScore > awayScore) {

            // Victoria local
            homeTeam.wins++;
            homeTeam.points += 3;

            awayTeam.losses++;

        } else if (homeScore < awayScore) {

            // Victoria visitante
            awayTeam.wins++;
            awayTeam.points += 3;

            homeTeam.losses++;

        } else {

            // Empate
            homeTeam.draws++;
            awayTeam.draws++;

            homeTeam.points++;
            awayTeam.points++;
        }
    }

    // Convertimos el Map en un array y ordenamos la clasificación
    return Array.from(standings.values()).sort((a, b) => {

        // Primero ordenamos por puntos
        if (a.points !== b.points) {
            return b.points - a.points;
        }

        // Si empatan a puntos, utilizamos diferencia de goles
        const goalDifferenceA = a.goalsFor - a.goalsAgainst;
        const goalDifferenceB = b.goalsFor - b.goalsAgainst;

        if (goalDifferenceA !== goalDifferenceB) {
            return goalDifferenceB - goalDifferenceA;
        }

        // Si siguen empatados, utilizamos goles a favor
        return b.goalsFor - a.goalsFor;
    });
}