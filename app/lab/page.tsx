import type { Metadata } from "next";
import { PlanLabPage } from "@/components/PlanLabPage";

export const metadata: Metadata = {
  title: "Plan Lab",
  description: "Compare two transparent meal-planning policies on the same fictional week.",
};

export default function Lab() {
  return <PlanLabPage />;
}
