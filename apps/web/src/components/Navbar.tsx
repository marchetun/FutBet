import Link from "next/link";
import { getCurrentUser } from "@/lib/current-user";
import LogoutButton from "@/components/LogoutButton";

export default async function Navbar() {
    const user = await getCurrentUser();

    return (
        <header className="border-b p-4">
            <nav className="flex items-center justify-between">
                <div className="flex gap-6">
                    <Link href="/">Home</Link>
                    <Link href="/matches">Matches</Link>
                    <Link href="/standings">Standings</Link>
                    <Link href="/teams">Teams</Link>
                    <Link href="/leaderboard">Leaderboard</Link>
                </div>

                <div className="flex items-center gap-4">
                    {user ? (
                        <>
                            <span>User: {user.email}</span>
                            <span>
                                Balance: {user.balance.toString()} credits
                            </span>
                             <Link href="/my-bets" className="px-4 py-2 rounded-full bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors cursor-pointer">
                                My bets
                            </Link>
                            <LogoutButton />
                        </>
                    ) : (
                        <>
                            <Link href="/login">
                                Log in
                            </Link>
                            <Link href="/register">
                                Sign up
                            </Link>
                        </>
                    )}
                   
                </div>
            </nav>
        </header>
    );
}