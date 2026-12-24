import {
  PrivacyPolicyContent,
  PrivacyPolicyLayout,
} from "@/components/PrivacyPolicy";
import { getPageMetadata } from "@/lib/metadata";

export const metadata = getPageMetadata({
  path: "/privacy",
  title: "Privacy Policy: Meron",
  description: "How Meron accesses, uses, stores, and shares Gmail and Google Calendar data, and how you can delete local copies and revoke access.",
});

export default function PrivacyPage() {
  return (
    <PrivacyPolicyLayout locale="en">
      <PrivacyPolicyContent locale="en" />
    </PrivacyPolicyLayout>
  );
}
