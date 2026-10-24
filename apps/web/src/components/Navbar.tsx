import Link from "next/link";
import { getCurrentUser } from "@/lib/current-user";
import LogoutButton from "@/components/LogoutButton";

export default async function Navbar() {
    const user = await getCurrentUser();

    return (
        <header className="border-b p-4">
            <nav className="flex items-center justify-between">
                <div className="flex gap-6">
                    <Link href="/">Inicio</Link>
                    <Link href="/matches">Partidos</Link>
                    <Link href="/standings">Clasificación</Link>
                    <Link href="/teams">Equipos</Link>
                </div>

                <div className="flex items-center gap-4">
                    {user ? (
                        <>
                            <span>{user.email}</span>
                            <span>
                                {user.balance.toString()} créditos
                            </span>
                            <LogoutButton />
                        </>
                    ) : (
                        <>
                            <Link href="/login">
                                Iniciar sesión
                            </Link>
                            <Link href="/register">
                                Registrarse
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}