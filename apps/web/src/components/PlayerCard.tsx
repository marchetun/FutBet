import type { Player } from "@/types/player";
import FootballShirt from "@/components/FootballShirt";
import { getClubColors } from "@/lib/club-colors";

type PlayerCardProps = {
    player: Player;
    clubColors: string | null;
};

export default function PlayerCard({
    player,
    clubColors,
}: PlayerCardProps) {

    const colors = getClubColors(clubColors);

    return (
        <div className="flex w-24 flex-col items-center gap-1">

            {player.photo ? (

                <img
                    src={player.photo}
                    alt={player.name}
                    className="h-16 w-16 rounded-full object-cover"
                />

            ) : (

                <FootballShirt
                    primary={colors.primary}
                    secondary={colors.secondary}
                    tertiary={colors.tertiary}
                    goalkeeper={player.position === "Goalkeeper"}
                />

            )}

            <span className="text-center text-xs font-semibold text-white">
                {player.name}
            </span>

            <span className="text-center text-xs text-green-200">
                {player.nationality}
            </span>

        </div>
    );
}