import type { Metadata } from "next";
import { MatchScreen, matchTitle } from "@/components/screens";
import { example } from "@/lib/tournament";

export const dynamicParams = false;

export function generateStaticParams() {
  return example.matches.map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/example/match/[id]">): Promise<Metadata> {
  return { title: `${matchTitle(example, (await params).id)} (예시)` };
}

export default async function Page({ params }: PageProps<"/example/match/[id]">) {
  return <MatchScreen t={example} id={(await params).id} />;
}
