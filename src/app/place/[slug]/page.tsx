import PlaceDetails from "@/components/Place/PlaceDetails";

export default async function PlacePage({ params }: { params: Promise<{ slug: string }> }) {
    const slug = (await params).slug;
    return <PlaceDetails slug={slug} />;
}
