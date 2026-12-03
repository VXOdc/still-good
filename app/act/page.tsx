import type { Metadata } from "next";
import { ActionPage } from "@/components/ActionPage";

export const metadata: Metadata = {
  title: "Take action",
  description: "Choose one practical food-waste prevention step for shopping, home, eating out or your community.",
};

export default function TakeAction() {
  return <ActionPage />;
}
