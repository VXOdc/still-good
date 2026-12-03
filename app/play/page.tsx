import type { Metadata } from "next";
import { FridgeRescuePage } from "@/components/FridgeRescuePage";

export const metadata: Metadata = {
  title: "Fridge Rescue",
  description: "A fictional, interactive dinner-planning game about adapting when plans change.",
};

export default function Play() {
  return <FridgeRescuePage />;
}
