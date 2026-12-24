import { BlogIndex } from "@/components/BlogIndex";
import { getPageMetadata } from "@/lib/metadata";

export const metadata = getPageMetadata({
  path: "/blog",
  title: "Blog: Meron",
  description: "News and release notes for Meron.",
  feed: true,
});

export default function BlogIndexPage() {
  return <BlogIndex locale="en" />;
}
