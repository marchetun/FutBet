
export type MatchResult = {
    homeTeamId: number;
    awayTeamId: number;
    homeScore: number | null;
    awayScore: number | null;
    utcDate: Date;
    status: string;
};

export type CalculatedOdds = {
    homeOdds: number;
    drawOdds: number;
    awayOdds: number;
};

type Stats = {
    wins: number;
    draws: number;
    losses: number;
    played: number;
};

function getStats(
    matches: MatchResult[],
    teamId: number,
    isHome: boolean
): Stats {
    const stats: Stats = {
        wins: 0,
        draws: 0,
        losses: 0,
        played: 0,
    };

    for (const match of matches) {
        if (match.status !== "FINISHED") continue;
        if (match.homeScore === null ||
            match.awayScore === null) continue;

        if (isHome && match.homeTeamId !== teamId) continue;
        if (!isHome && match.awayTeamId !== teamId) continue;

        stats.played++;

        const teamGoals = isHome
            ? match.homeScore
            : match.awayScore;

        const opponentGoals = isHome
            ? match.awayScore
            : match.homeScore;

        if (teamGoals > opponentGoals) {
            stats.wins++;
        } else if (teamGoals === opponentGoals) {
            stats.draws++;
        } else {
            stats.losses++;
        }
    }

    return stats;
}

export function calculateOdds(
    matches: MatchResult[],
    homeTeamId: number,
    awayTeamId: number
): CalculatedOdds | null {

    const home = getStats(matches, homeTeamId, true);
    const away = getStats(matches, awayTeamId, false);

    // Evitamos calcular cuotas con muy pocos partidos.
    if (home.played < 3 || away.played < 3) {
        return null;
    }

    const homeWinProbability =
        (home.wins / home.played +
         away.losses / away.played) / 2;

    const drawProbability =
        (home.draws / home.played +
         away.draws / away.played) / 2;

    const awayWinProbability =
        (home.losses / home.played +
         away.wins / away.played) / 2;

    // Suavizado para evitar probabilidades 0.
    const smoothing = 0.05;

    const pHome = homeWinProbability + smoothing;
    const pDraw = drawProbability + smoothing;
    const pAway = awayWinProbability + smoothing;

    const total = pHome + pDraw + pAway;

    return {
        homeOdds: Number((total / pHome).toFixed(3)),
        drawOdds: Number((total / pDraw).toFixed(3)),
        awayOdds: Number((total / pAway).toFixed(3)),
    };
}
