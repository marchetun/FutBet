export type Player = {
    id: number;
    externalId: number;
    name: string;
    position: string | null;
    nationality: string | null;
    dateOfBirth: Date | null;
    photo: string | null;
    teamId: number;
};