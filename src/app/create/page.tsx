import Link from "next/link";
import { CreateRoomForm } from "./create-room-form";

export default function CreatePage() {
  return (
    <main className="page">
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
        <Link href="/" className="back-link">
          ← トップへ
        </Link>
        <header className="mb-8 mt-4">
          <p className="brand-mark">Original Bingo Maker</p>
          <h1 className="page-title">ルームを作成</h1>
          <p className="lead">
            マス数・項目・モードを設定して、参加者に配るルームを作ります。
          </p>
        </header>
        <CreateRoomForm />
      </div>
    </main>
  );
}
