import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main style={{ padding: 32 }}>
      <h1>403 Forbidden</h1>
      <p>このページへアクセスする権限がありません。</p>
      <Link href="/">トップへ戻る</Link>
    </main>
  );
}
