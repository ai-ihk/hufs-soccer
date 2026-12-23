import type { Metadata } from "next";
import { FollowingScreen } from "@/components/screens";
import { example } from "@/lib/tournament";

export const metadata: Metadata = { title: "팔로잉 (예시)" };

export default function Page() {
  return <FollowingScreen t={example} />;
}
