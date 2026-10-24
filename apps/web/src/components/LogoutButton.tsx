"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
    const router = useRouter();

    async function handleLogout() {
        const response = await fetch("/api/logout", {
            method: "POST",
        });

        if (!response.ok) {
            return;
        }

        router.push("/login");
        router.refresh();
    }

    return (
        <button onClick={handleLogout}   className="px-4 py-2 rounded-full bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors cursor-pointer" >
            Cerrar sesión
        </button>
    );
}