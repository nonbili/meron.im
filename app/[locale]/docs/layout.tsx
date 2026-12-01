import { ImageLightbox } from "@/components/ImageLightbox";

export default function LocalizedDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <ImageLightbox />
    </>
  );
}
