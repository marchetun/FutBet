import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";

export async function POST(request : Request){
    try{
        const {email, password} =  await request.json();

        // 1. Validar los datos recibidos
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            email.length > 254 ||
            password.length < 8 ||
            password.length > 128
        ) {
            return NextResponse.json(
                { error: "Email o contraseña no válidos" },
                { status: 400 }
            );
            }
    
        //Normalize email

        const normalize_email = email.trim().toLocaleLowerCase();

        const existingUser = await prisma.user.findUnique({
            where : {
                email :normalize_email,
            },
        });
    

         if (existingUser) {
            return NextResponse.json(
                { error: "El email ya está registrado" },
                { status: 409 }
            );
        }


        const passwordHash = await bcrypt.hash(password, 12);
    
        const user = await prisma.user.create({
            data : {
                email : normalize_email,
                passwordHash,
                role : "NORMAL",
            },
        });

        await createSession(user.id);

            return NextResponse.json(
            {
                message: "Usuario registrado correctamente",
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                },
            },
            { status: 201 }
        );

        }catch(error){
               if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return NextResponse.json(
                { error: "El email ya está registrado" },
                { status: 409 }
            );
        }

        console.error("Error al registrar usuario:", error);

        return NextResponse.json(
            { error: "Error interno del servidor" },
            { status: 500 }
        );
    }
}