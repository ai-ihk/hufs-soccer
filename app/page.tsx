import { HomeScreen } from "@/components/screens";
import { live } from "@/lib/tournament";

export default function Page() {
  return <HomeScreen t={live} />;
}
