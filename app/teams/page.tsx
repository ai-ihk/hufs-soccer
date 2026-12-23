import type { Metadata } from "next";
import { TeamsScreen } from "@/components/screens";
import { live } from "@/lib/tournament";

export const metadata: Metadata = { title: "참가 학과" };

export default function Page() {
  return <TeamsScreen t={live} />;
}
