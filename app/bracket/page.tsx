import type { Metadata } from "next";
import { BracketScreen } from "@/components/screens";
import { live } from "@/lib/tournament";

export const metadata: Metadata = { title: "대진표" };

export default function Page() {
  return <BracketScreen t={live} />;
}
