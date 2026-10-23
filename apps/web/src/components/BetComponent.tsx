
"use client";

import { useState } from "react";
import type { Odds } from "@/types/odds";

type BetSelection = "HOME" | "DRAW" | "AWAY";

type BetComponentProps = {
    matchId: number;
    odds: Odds;
};

export default function BetComponent({
    matchId,
    odds,
}: BetComponentProps) {

    const [selection, setSelection] =
        useState<BetSelection | null>(null);

    const [stake, setStake] = useState("");

    const options: {
        value: BetSelection;
        label: string;
        odd: number | null;
    }[] = [
        { value: "HOME", label: "1", odd: odds.homeOdds },
        { value: "DRAW", label: "X", odd: odds.drawOdds },
        { value: "AWAY", label: "2", odd: odds.awayOdds },
    ];

    const selectedOption = options.find(
        option => option.value === selection
    );

    const selectedOdd = selectedOption?.odd ?? null;

    const stakeNumber = Number(stake);

    const validStake =
        stake.trim() !== "" &&
        Number.isFinite(stakeNumber) &&
        stakeNumber > 0;

    const potentialPayout =
        selectedOdd !== null && validStake
            ? stakeNumber * selectedOdd
            : 0;

    function handleBet() {
        if (
            !selection ||
            selectedOdd === null ||
            selectedOdd <= 1 ||
            !validStake
        ) {
            return;
        }

        // Más adelante:
        // POST /api/bets
        // { matchId, selection, stake }

        console.log("Apuesta preparada:", {
            matchId,
            selection,
            stake: stakeNumber,
            oddsDisplayed: selectedOdd,
        });
    }

    return (
        <div className="mt-4 border-t pt-4 space-y-3">

            <h3 className="text-sm font-semibold">
                Apuesta 1X2
            </h3>

            <div className="grid grid-cols-3 gap-2">
                {options.map(option => (
                    <button
                        key={option.value}
                        type="button"
                        disabled={
                            option.odd === null ||
                            option.odd <= 1
                        }
                        onClick={() =>
                            setSelection(option.value)
                        }
                        className={`
                            rounded-lg border p-2 text-sm
                            transition-colors
                            ${
                                selection === option.value
                                    ? "border-blue-500 bg-blue-100 text-blue-900"
                                    : "border-gray-300 hover:bg-gray-100"
                            }
                            disabled:opacity-40
                            disabled:cursor-not-allowed
                        `}
                    >
                        <div className="font-semibold">
                            {option.label}
                        </div>

                        <div>
                            {option.odd?.toFixed(2) ?? "-"}
                        </div>
                    </button>
                ))}
            </div>

            {selection !== null && selectedOdd !== null && (
                <div className="space-y-3">

                    <label className="block text-sm">
                        Importe de la apuesta
                        <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={stake}
                            onChange={event =>
                                setStake(event.target.value)
                            }
                            className="mt-1 w-full rounded-lg border p-2"
                            placeholder="Ej. 10"
                        />
                    </label>

                    <p className="text-sm">
                        Retorno potencial:{" "}
                        <strong>
                            {potentialPayout.toFixed(2)}
                        </strong>{" "}
                        créditos
                    </p>

                    <button
                        type="button"
                        onClick={handleBet}
                        disabled={
                            !validStake ||
                            selectedOdd <= 1
                        }
                        className="
                            w-full rounded-lg bg-blue-600
                            px-4 py-2 text-white
                            hover:bg-blue-700
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                        "
                    >
                        Preparar apuesta
                    </button>
                </div>
            )}
        </div>
    );
}
