
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type AuthMode = "login" | "register";

type AuthFormProps = {
    mode: AuthMode;
};

export default function AuthForm({ mode }: AuthFormProps) {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isRegister = mode === "register";

    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError(null);
        setLoading(true);

        try {
            const response = await fetch(
                isRegister ? "/api/register" : "/api/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email,
                        password,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Error de autenticación"
                );
            }

            // El backend ya ha enviado la cookie JWT
            router.push("/matches");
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
        <div className="mx-auto mt-16 max-w-md px-4">
            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-2xl border border-gray-200 bg-white p-8 shadow-sm text-gray-900"
            >
                <h1 className="text-2xl font-bold">
                    {isRegister
                        ? "Crear cuenta en FutBet"
                        : "Iniciar sesión"}
                </h1>

                <div>
                    <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-medium"
                    >
                        Correo electrónico
                    </label>

                    <input
                        id="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                        placeholder="ejemplo@gmail.com"
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="mb-2 block text-sm font-medium"
                    >
                        Contraseña
                    </label>

                    <input
                        id="password"
                        type="password"
                        required
                        minLength={isRegister ? 8 : undefined}
                        autoComplete={
                            isRegister
                                ? "new-password"
                                : "current-password"
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                        placeholder="Introduce tu contraseña"
                    />
                </div>

                {error && (
                    <p role="alert" className="text-sm text-red-600">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading
                        ? "Procesando..."
                        : isRegister
                            ? "Registrarse"
                            : "Iniciar sesión"}
                </button>

                <p className="text-center text-sm text-gray-600">
                    {isRegister
                        ? "¿Ya tienes una cuenta?"
                        : "¿Todavía no tienes una cuenta?"}{" "}
                    <Link
                        href={isRegister ? "/login" : "/register"}
                        className="font-semibold text-blue-600 hover:underline"
                    >
                        {isRegister
                            ? "Inicia sesión"
                            : "Regístrate"}
                    </Link>
                </p>
            </form>
        </div>
    );
}
