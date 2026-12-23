import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** 대회가 시작되면 app/example 폴더와 data/example 폴더를 지워도 된다. */
export default function ExampleLayout({ children }: LayoutProps<"/example">) {
  return (
    <>
      <p className="example-notice">예시 화면이에요. 대진, 날짜, 점수는 모두 가짜예요.</p>
      {children}
    </>
  );
}
