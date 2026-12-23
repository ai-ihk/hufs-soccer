import Link from "next/link";

export default function NotFound() {
  return (
    <main className="navy missing">
      <div className="wrap waiting">
        <h1>없는 화면이에요</h1>
        <p>주소가 바뀌었거나 잘못 적혔을 수 있어요.</p>
        <Link href="/">경기 화면으로 가기</Link>
      </div>
    </main>
  );
}
