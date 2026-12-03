import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";

export const metadata: Metadata = {
  title: "Good food. Gone too soon.",
  description: "A clear, human look at where food gets wasted, with one useful action to try at home.",
};

export default function Home() {
  return <HomePage />;
}
