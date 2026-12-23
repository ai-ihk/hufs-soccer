import type { Metadata } from "next";
import { FollowingScreen } from "@/components/screens";
import { live } from "@/lib/tournament";

export const metadata: Metadata = { title: "팔로잉" };

export default function Page() {
  return <FollowingScreen t={live} />;
}
