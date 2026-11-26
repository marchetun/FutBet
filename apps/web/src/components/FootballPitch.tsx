import type { Player } from "@/types/player";
import PlayerCard from "@/components/PlayerCard";

function PositionGroup({
    title,
    players,
    clubColors,
}: {
    title: string;
    players: Player[];
    clubColors: string | null;
}) {

    return (
        <section className="relative z-10 space-y-4 py-6">

            <h2 className="text-center text-sm font-bold uppercase tracking-widest text-white">
                {title}
            </h2>

            <div className="flex flex-wrap justify-center gap-4">

                {players.map(player => (
                    <PlayerCard
                        key={player.id}
                        player={player}
                        clubColors={clubColors}
                    />
                ))}

            </div>

        </section>
    );
}

export default function FootballPitch({
    players,
    clubColors,
}: {
    players: Player[];
    clubColors: string | null;
}) {

    const goalkeepers = players.filter(
        player => player.position === "Goalkeeper"
    );

    const defenders = players.filter(
        player => player.position === "Defence"
    );

    const midfielders = players.filter(
        player => player.position === "Midfield"
    );

    const forwards = players.filter(
        player => player.position === "Offence"
    );

    const unknown = players.filter(
        player => ![
            "Goalkeeper",
            "Defence",
            "Midfield",
            "Offence",
        ].includes(player.position ?? "")
    );

    return (
        <div className="space-y-6">

            <div className="relative overflow-hidden rounded-2xl bg-green-700 p-6">

                {/* Pitch markings */}

                <div className="pointer-events-none absolute inset-4 border-2 border-white/40">

                    {/* Halfway line */}

                    <div className="absolute top-1/2 w-full border-t-2 border-white/40" />

                    {/* Centre circle */}

                    <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40" />

                    {/* Top penalty area */}

                    <div className="absolute left-1/2 top-0 h-24 w-1/2 -translate-x-1/2 border-2 border-t-0 border-white/40" />

                    {/* Bottom penalty area */}

                    <div className="absolute bottom-0 left-1/2 h-24 w-1/2 -translate-x-1/2 border-2 border-b-0 border-white/40" />

                </div>

                {/* Players */}

                <PositionGroup
                    title="Forwards"
                    players={forwards}
                    clubColors={clubColors}
                />

                <PositionGroup
                    title="Midfielders"
                    players={midfielders}
                    clubColors={clubColors}
                />

                <PositionGroup
                    title="Defenders"
                    players={defenders}
                    clubColors={clubColors}
                />

                <PositionGroup
                    title="Goalkeepers"
                    players={goalkeepers}
                    clubColors={clubColors}
                />

            </div>

            {unknown.length > 0 && (

                <div className="rounded-xl bg-gray-700 p-4">

                    <PositionGroup
                        title="Unassigned position"
                        players={unknown}
                        clubColors={clubColors}
                    />

                </div>

            )}

        </div>
    );
}