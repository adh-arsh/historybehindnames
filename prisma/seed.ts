import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    // Countries
    await prisma.place.upsert({
        where: { slug: "india" },
        update: {},
        create: {
            slug: "india",
            name: "India",
            latitude: 20.5937,
            longitude: 78.9629,
            type: "COUNTRY",
            shortDesc: "A country in South Asia.",
            meaning: "Derived from the River Indus.",
        },
    });

    await prisma.place.upsert({
        where: { slug: "usa" },
        update: {},
        create: {
            slug: "usa",
            name: "United States",
            latitude: 37.0902,
            longitude: -95.7129,
            type: "COUNTRY",
            shortDesc: "A country in North America.",
            meaning: "United States of America.",
        },
    });

    // Cities
    await prisma.place.upsert({
        where: { slug: "bangalore" },
        update: {},
        create: {
            slug: "bangalore",
            name: "Bangalore",
            latitude: 12.9716,
            longitude: 77.5946,
            type: "CITY",
            shortDesc: "Capital of Karnataka.",
            meaning: "Town of Boiled Beans (Benda-Kaal-Uru).",
        },
    });

    await prisma.place.upsert({
        where: { slug: "new-york" },
        update: {},
        create: {
            slug: "new-york",
            name: "New York City",
            latitude: 40.7128,
            longitude: -74.0060,
            type: "CITY",
            shortDesc: "Most populous city in the US.",
            meaning: "Named after the Duke of York.",
        },
    });

    // Localities
    await prisma.place.upsert({
        where: { slug: "koramangala" },
        update: {},
        create: {
            slug: "koramangala",
            name: "Koramangala",
            latitude: 12.9279,
            longitude: 77.6271,
            type: "LOCALITY",
            shortDesc: "A locality in Bangalore.",
            meaning: "Unknown origin, possibly related to 'Kora' (a community).",
        },
    });

    await prisma.place.upsert({
        where: { slug: "indiranagar" },
        update: {},
        create: {
            slug: "indiranagar",
            name: "Indiranagar",
            latitude: 12.9719,
            longitude: 77.6412,
            type: "LOCALITY",
            shortDesc: "A medium-sized neighbourhood in east Bangalore.",
            meaning: "Named after Indira Gandhi.",
        },
    });

    // Test User
    const hashedPassword = await bcrypt.hash("password123", 10);
    await prisma.user.upsert({
        where: { email: "test@example.com" },
        update: {},
        create: {
            email: "test@example.com",
            password: hashedPassword,
            name: "Test User",
            role: "USER",
        },
    });

    // Admin User
    await prisma.user.upsert({
        where: { email: "admin@example.com" },
        update: {},
        create: {
            email: "admin@example.com",
            password: hashedPassword,
            name: "Admin User",
            role: "ADMIN",
        },
    });

    console.log("Seeding completed.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
