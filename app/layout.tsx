import "@fontsource-variable/sofia-sans-extra-condensed/wght.css";
import "wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css";
import "./fonts/goal/goal.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Tabs } from "@/components/Tabs";
import { live } from "@/lib/tournament";

const title = `${live.year} ${live.name}`;
const description = `${live.host}가 전하는 ${live.name} 일정과 결과`;

export const metadata: Metadata = {
  title: { default: title, template: `%s | ${live.name}` },
  description,
  applicationName: live.name,
  appleWebApp: { capable: true, title: live.name, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  openGraph: { title, description, locale: "ko_KR", type: "website", siteName: live.name },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#002d56",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>
        <Tabs />
        {children}
      </body>
    </html>
  );
}
