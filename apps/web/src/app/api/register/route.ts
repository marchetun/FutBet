import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";

export async function POST(request : Request){
    try{
        const {email, password, username} =  await request.json();

        // 1. Validar los datos recibidos
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof username !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            email.length > 254 ||
            password.length < 8 ||
            password.length > 128 ||
            username.trim().length < 3 ||
            username.trim().length > 20 ||
            !/^[A-Za-z0-9_]+$/.test(username.trim())
        ) {
            return NextResponse.json(
                { error: "Invalid email, password, or username" },
                { status: 400 }
            );
            }
    
        //Normalize email
        const normalize_email = email.trim().toLowerCase();
        const normalize_username = username.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({
            where : {
                email :normalize_email,
            },
        });
    

         if (existingUser) {
            return NextResponse.json(
                { error: "Email is already registered" },
                { status: 409 }
            );
        }

        const existingUsername = await prisma.user.findUnique({
            where: {
                username: normalize_username,
            },
        });

        if (existingUsername) {
            return NextResponse.json(
                { error: "Username is already registered" },
                { status: 409 }
            );
        }

        const passwordHash = await bcrypt.hash(password, 12);
    
        const user = await prisma.user.create({
            data : {
                email : normalize_email,
                passwordHash,
                username: normalize_username,
                role : "NORMAL",
            },
        });

        await createSession(user.id);

            return NextResponse.json(
            {
                message: "User registered successfully",
                user: {
                    id: user.id,
                    email: user.email,
                    username: user.username,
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
            const target = error.meta?.target;
            if (
                Array.isArray(target)
                    ? target.includes("username")
                    : typeof target === "string" &&
                      target.includes("username")
            ) {
                return NextResponse.json(
                    { error: "Username is already registered" },
                    { status: 409 }
                );
            }

            return NextResponse.json(
                { error: "Email is already registered" },
                { status: 409 }
            );
        }

        console.error("Error al registrar usuario:", error);

        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}