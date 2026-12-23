import type { Metadata } from "next";
import { MatchScreen, matchTitle } from "@/components/screens";
import { live } from "@/lib/tournament";

export const dynamicParams = false;

export function generateStaticParams() {
  return live.matches.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/match/[id]">): Promise<Metadata> {
  return { title: matchTitle(live, (await params).id) };
}

export default async function Page({ params }: PageProps<"/match/[id]">) {
  return <MatchScreen t={live} id={(await params).id} />;
}
