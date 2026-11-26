export type ExternalPlayer = {
    id: number;
    name: string;
    position: string | null;
    dateOfBirth: string | null;
    nationality: string | null;
};

export type ExternalTeam = {
    id: number;
    name: string;
    shortName: string | null;
    tla: string | null;
    crest: string | null;
    venue: string | null;
    founded: number | null;
    website: string | null;
    clubColors: string | null;

    coach?: {
        id: number;
        name: string | null;
    } | null;

    squad?: ExternalPlayer[];
};

export type ExternalTeamsResponse = {
    teams: ExternalTeam[];
};