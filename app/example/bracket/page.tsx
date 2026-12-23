import type { Metadata } from "next";
import { BracketScreen } from "@/components/screens";
import { example } from "@/lib/tournament";

export const metadata: Metadata = { title: "대진표 (예시)" };

export default function Page() {
  return <BracketScreen t={example} />;
}
