import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms",
  description: "Plain-language terms for the Still Good educational food-waste project.",
};

export default function Terms() {
  return <LegalPage page="terms" />;
}
