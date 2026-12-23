import type { Metadata } from "next";
import { TeamScreen } from "@/components/screens";
import { live } from "@/lib/tournament";

export const dynamicParams = false;

export function generateStaticParams() {
  return live.teams.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/team/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: live.teams.find((team) => team.id === id)?.name };
}

export default async function Page({ params }: PageProps<"/team/[id]">) {
  return <TeamScreen t={live} id={(await params).id} />;
}
