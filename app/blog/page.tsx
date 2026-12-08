import type { Metadata } from "next";
import { BlogIndex } from "@/components/BlogIndex";

export const metadata: Metadata = {
  title: "Blog: Meron",
  description: "News and release notes for Meron.",
  alternates: {
    canonical: "/blog",
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

export default function BlogIndexPage() {
  return <BlogIndex locale="en" />;
}
