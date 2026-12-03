import type { Metadata } from "next";
import { ExplorePage } from "@/components/ExplorePage";

export const metadata: Metadata = {
  title: "Explore the journey",
  description: "Follow food from harvest and transport through retail, food service and home.",
};

export default function Explore() {
  return <ExplorePage />;
}
