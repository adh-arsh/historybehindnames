import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const slug = (await params).slug;

    try {
        const place = await prisma.place.findUnique({
            where: { slug },
            include: {
                revisions: {
                    where: { status: "APPROVED" },
                    orderBy: { createdAt: "desc" },
                    take: 1,
                    include: {
                        author: {
                            select: { name: true },
                        },
                    },
                },
            },
        });

        if (!place) {
            return NextResponse.json({ error: "Place not found" }, { status: 404 });
        }

        return NextResponse.json(place);
    } catch (error) {
        console.error("Error fetching place:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const slug = (await params).slug;
    const { content } = await request.json();

    if (!content) {
        return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    try {
        const place = await prisma.place.findUnique({ where: { slug } });
        if (!place) {
            return NextResponse.json({ error: "Place not found" }, { status: 404 });
        }

        const revision = await prisma.revision.create({
            data: {
                placeId: place.id,
                authorId: session.user.id,
                content,
                status: "PENDING",
            },
        });

        return NextResponse.json(revision, { status: 201 });
    } catch (error) {
        console.error("Error creating revision:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
