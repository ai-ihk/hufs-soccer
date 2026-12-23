import type { Metadata } from "next";
import { TeamsScreen } from "@/components/screens";
import { example } from "@/lib/tournament";

export const metadata: Metadata = { title: "참가 학과 (예시)" };

export default function Page() {
  return <TeamsScreen t={example} />;
}
