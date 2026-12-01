import type { Metadata } from "next";
import { DocsIndex } from "@/components/DocsIndex";

export const metadata: Metadata = {
  title: "Docs: Meron",
  description:
    "Reference guides for getting the most out of Meron on desktop and mobile.",
  alternates: {
    canonical: "/docs",
  },
};

export default function DocsIndexPage() {
  return <DocsIndex locale="en" />;
}
