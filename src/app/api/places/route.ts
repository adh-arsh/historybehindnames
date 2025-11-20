import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const minLat = parseFloat(searchParams.get("minLat") || "-90");
    const maxLat = parseFloat(searchParams.get("maxLat") || "90");
    const minLng = parseFloat(searchParams.get("minLng") || "-180");
    const maxLng = parseFloat(searchParams.get("maxLng") || "180");
    const zoom = parseInt(searchParams.get("zoom") || "2");

    let types: string[] = [];

    // Zoom logic
    if (zoom < 5) {
        types = ["COUNTRY", "CAPITAL"]; // Show countries and capitals at low zoom
    } else if (zoom < 10) {
        types = ["CITY", "TOWN"]; // Show cities and towns at medium zoom
    } else {
        types = ["LOCALITY"]; // Show localities at high zoom
    }

    // If zoomed in enough, we might want to show everything from higher levels too?
    // For now, let's stick to the requested logic: "tiles will be visible based on whats on the map based on zoom level"
    // But usually you still want to see cities when zoomed into a locality.
    // Let's make it additive.
    if (zoom >= 5) {
        types.push("COUNTRY", "CAPITAL");
    }
    if (zoom >= 10) {
        types.push("CITY", "TOWN");
    }

    try {
        const places = await prisma.place.findMany({
            where: {
                latitude: {
                    gte: minLat,
                    lte: maxLat,
                },
                longitude: {
                    gte: minLng,
                    lte: maxLng,
                },
                type: {
                    in: types,
                },
            },
            select: {
                id: true,
                slug: true,
                name: true,
                latitude: true,
                longitude: true,
                type: true,
                shortDesc: true,
                meaning: true,
            },
        });

        return NextResponse.json(places);
    } catch (error) {
        console.error("Error fetching places:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, meaning, type, shortDesc, latitude, longitude } = body;

        if (!name || !latitude || !longitude || !type) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Simple slug generation
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

        // Check if slug exists and append random string if needed
        let uniqueSlug = slug;
        let counter = 0;
        while (await prisma.place.findUnique({ where: { slug: uniqueSlug } })) {
            counter++;
            uniqueSlug = `${slug}-${counter}`;
        }

        const place = await prisma.place.create({
            data: {
                slug: uniqueSlug,
                name,
                meaning,
                type,
                shortDesc,
                latitude,
                longitude,
            },
        });

        return NextResponse.json(place);
    } catch (error) {
        console.error("Error creating place:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
