
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();

        //Validar los datos
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        //Buscar el usuario
        const user = await prisma.user.findUnique({
            where: {
                email: email.trim().toLowerCase(),
            },
        });

        if (!user) {
            return NextResponse.json(
                { error: "Incorrect email or password" },
                { status: 401 }
            );
        }

        //Comprobar contraseña
        const validPassword = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!validPassword) {
            return NextResponse.json(
                { error: "Incorrect email or password" },
                { status: 401 }
            );
        }

        //Crear JWT y guardarlo en cookie
        await createSession(user.id);

        return NextResponse.json({
            message: "Logged in successfully",
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                balance: user.balance.toString(),
            },
        });

    } catch (error) {
        console.error("Error al iniciar sesión:", error);

        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
