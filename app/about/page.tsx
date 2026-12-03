import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "About",
  description: "About Still Good, its educational food-waste project, limits, and research use.",
};

export default function About() {
  return <LegalPage page="about" />;
}
