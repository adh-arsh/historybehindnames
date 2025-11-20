import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const revisions = await prisma.revision.findMany({
            where: { status: "PENDING" },
            include: {
                place: { select: { name: true, slug: true } },
                author: { select: { name: true, email: true } },
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(revisions);
    } catch (error) {
        console.error("Error fetching revisions:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, status } = await request.json();

    if (!id || !["APPROVED", "REJECTED"].includes(status)) {
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    try {
        const revision = await prisma.revision.update({
            where: { id },
            data: { status },
        });

        return NextResponse.json(revision);
    } catch (error) {
        console.error("Error updating revision:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
