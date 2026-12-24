import { getHomeMetadata } from "@/lib/metadata";
import { HomePage } from "./[locale]/page";

export const metadata = getHomeMetadata();

export default function RootPage() {
  return <HomePage locale="en" />;
}
