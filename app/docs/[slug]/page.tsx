import { notFound } from "next/navigation";
import { DocsPage } from "@/components/DocsPage";
import { getDocSlugs, getDocPage, getDocMetadata } from "@/lib/docs";

export const dynamicParams = false;

export function generateStaticParams() {
  return getDocSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = getDocPage(slug);
  if (!doc) notFound();
  return getDocMetadata(doc);
}

export default async function DocRoutePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <DocsPage slug={slug} />;
}
