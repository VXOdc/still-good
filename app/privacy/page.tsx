import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Still Good keeps the core kitchen experience local-first.",
};

export default function Privacy() {
  return <LegalPage page="privacy" />;
}
