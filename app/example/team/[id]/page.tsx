import type { Metadata } from "next";
import { TeamScreen } from "@/components/screens";
import { example } from "@/lib/tournament";

export const dynamicParams = false;

export function generateStaticParams() {
  return example.teams.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/example/team/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: example.teams.find((team) => team.id === id)?.name };
}

export default async function Page({ params }: PageProps<"/example/team/[id]">) {
  return <TeamScreen t={example} id={(await params).id} />;
}
