import "@fontsource-variable/sofia-sans-extra-condensed/wght.css";
import "wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css";
import "./fonts/goal/goal.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Tabs } from "@/components/Tabs";
import { live } from "@/lib/tournament";

const { title } = live;
const description = `${title} 경기 일정, 결과, 대진표`;

export const metadata: Metadata = {
  title: { default: title, template: `%s | ${title}` },
  description,
  applicationName: title,
  appleWebApp: { capable: true, title: live.name, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  openGraph: { title, description, locale: "ko_KR", type: "website", siteName: title },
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
        <footer className="credit">운영 {live.host}</footer>
      </body>
    </html>
  );
}
