import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Licenses",
  description: "Project license, font credits, dependency licenses, and source citations for Still Good.",
};

export default function Licenses() {
  return <LegalPage page="licenses" />;
}
