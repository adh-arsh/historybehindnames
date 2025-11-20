import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const place = await prisma.place.findUnique({ where: { slug: "bangalore" } });
    const user = await prisma.user.findUnique({ where: { email: "test@example.com" } });

    if (!place || !user) {
        console.error("Place or User not found");
        return;
    }

    await prisma.revision.create({
        data: {
            placeId: place.id,
            authorId: user.id,
            content: "This is a manually injected pending revision for verification.",
            status: "PENDING",
        },
    });

    console.log("Pending revision created.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
