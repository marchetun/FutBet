
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Odds } from "@/types/odds";

type BetSelection = "HOME" | "DRAW" | "AWAY";

type BetComponentProps = {
    matchId: number;
    odds: Odds;
};

type CreatedBet = {
    id: number;
    matchId: number;
    selection: BetSelection;
    odds: string;
    stake: string;
    status: string;
};

// Envía la apuesta al backend
async function placeBet(
    matchId: number,
    selection: BetSelection,
    stake: number
): Promise<CreatedBet> {
    const response = await fetch("/api/bets", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            matchId,
            selection,
            stake: stake.toFixed(2),
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "No se pudo realizar la apuesta"
        );
    }

    return data.bet;
}

export default function BetComponent({
    matchId,
    odds,
}: BetComponentProps) {
    const router = useRouter();

    // Selección del resultado: 1, X o 2
    const [selection, setSelection] =
        useState<BetSelection | null>(null);

    // Importe introducido por el usuario
    const [stake, setStake] = useState("");

    // Estados de la petición
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Opciones disponibles para apostar
    const options: {
        value: BetSelection;
        label: string;
        odd: number | null;
    }[] = [
        {
            value: "HOME",
            label: "1",
            odd: odds.homeOdds,
        },
        {
            value: "DRAW",
            label: "X",
            odd: odds.drawOdds,
        },
        {
            value: "AWAY",
            label: "2",
            odd: odds.awayOdds,
        },
    ];

    // Opción seleccionada
    const selectedOption = options.find(
        (option) => option.value === selection
    );

    const selectedOdd = selectedOption?.odd ?? null;

    // Convertimos el importe a número
    const stakeNumber = Number(stake);

    // Validamos que el importe sea positivo
    // y tenga como máximo dos decimales
    const validStake =
        /^\d+(\.\d{1,2})?$/.test(stake) &&
        Number.isFinite(stakeNumber) &&
        stakeNumber > 0;

    // Calculamos el posible premio
    const potentialPayout =
        selectedOdd !== null && validStake
            ? stakeNumber * selectedOdd
            : 0;

    // Envía la apuesta al servidor
    async function handleBet() {
        if (
            !selection ||
            selectedOdd === null ||
            selectedOdd <= 1 ||
            !validStake ||
            loading
        ) {
            return;
        }

        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const bet = await placeBet(
                matchId,
                selection,
                stakeNumber
            );

            console.log("Apuesta registrada:", bet);

            setSuccess(
                `Apuesta #${bet.id} registrada correctamente`
            );

            // Limpiamos el formulario
            setSelection(null);
            setStake("");

            // Actualizamos los Server Components,
            // incluido el saldo del Navbar
            router.refresh();

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Error desconocido"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mt-4 border-t pt-4 space-y-3">

            <h3 className="text-sm font-semibold">
                Apuesta 1X2
            </h3>

            {/* Botones 1, X, 2 */}
            <div className="grid grid-cols-3 gap-2">
                {options.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        disabled={
                            loading ||
                            option.odd === null ||
                            option.odd <= 1
                        }
                        onClick={() => {
                            setSelection(option.value);
                            setError(null);
                            setSuccess(null);
                        }}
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

            {/* Formulario de apuesta */}
            {selection !== null && selectedOdd !== null && (
                <div className="space-y-3">

                    <label className="block text-sm">
                        Importe de la apuesta

                        <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={stake}
                            disabled={loading}
                            onChange={(event) => {
                                setStake(event.target.value);
                                setError(null);
                                setSuccess(null);
                            }}
                            className="
                                mt-1 w-full rounded-lg
                                border p-2
                            "
                            placeholder="Ej. 10"
                        />
                    </label>

                    {/* Premio potencial */}
                    <p className="text-sm">
                        Retorno potencial:{" "}
                        <strong>
                            {potentialPayout.toFixed(2)}
                        </strong>{" "}
                        créditos
                    </p>

                    {/* Botón para confirmar */}
                    <button
                        type="button"
                        onClick={handleBet}
                        disabled={
                            !validStake ||
                            selectedOdd <= 1 ||
                            loading
                        }
                        className="
                            w-full rounded-lg bg-blue-600
                            px-4 py-2 text-white
                            hover:bg-blue-700
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                            cursor-pointer
                        "
                    >
                        {loading
                            ? "Registrando apuesta..."
                            : "Realizar apuesta"}
                    </button>
                </div>
            )}

            {/* Mensaje de error */}
            {error && (
                <p
                    role="alert"
                    className="text-sm text-red-600"
                >
                    {error}
                </p>
            )}

            {/* Mensaje de éxito */}
            {success && (
                <p
                    role="status"
                    className="text-sm text-green-600"
                >
                    {success}
                </p>
            )}
        </div>
    );
}
