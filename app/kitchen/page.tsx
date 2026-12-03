import type { Metadata } from "next";
import { KitchenPage } from "@/components/KitchenPage";

export const metadata: Metadata = {
  title: "My Kitchen",
  description: "A private list and waste log stored in this browser only.",
  robots: { index: false, follow: false },
};

export default function Kitchen() {
  return <KitchenPage />;
}
