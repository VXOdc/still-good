import type { Metadata } from "next";
import { SourcesPage } from "@/components/SourcesPage";

export const metadata: Metadata = {
  title: "Sources & methods",
  description: "Read the sources, boundaries and methods behind Still Good’s food waste figures and private kitchen tracker.",
};

export default function Sources() {
  return <SourcesPage />;
}
