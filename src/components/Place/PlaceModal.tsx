"use client";

import Modal from "@/components/UI/Modal";
import PlaceDetails from "@/components/Place/PlaceDetails";

interface PlaceModalProps {
    slug: string | null;
    onClose: () => void;
}

export default function PlaceModal({ slug, onClose }: PlaceModalProps) {
    return (
        <Modal isOpen={!!slug} onClose={onClose}>
            {slug && <PlaceDetails slug={slug} />}
        </Modal>
    );
}
