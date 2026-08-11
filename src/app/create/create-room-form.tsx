"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createRoomAction } from "@/lib/actions/rooms";
import {
  findDuplicateItems,
  parseCsvItems,
  parseTextItems,
} from "@/lib/parse-items";
import {
  GRID_SIZES,
  requiredItemCount,
  type GameMode,
  type GridSize,
} from "@/lib/types";
import { useSessionStore } from "@/store/session-store";

export function CreateRoomForm() {
  const router = useRouter();
  const setPlayerId = useSessionStore((s) => s.setPlayerId);
  const [gridSize, setGridSize] = useState<GridSize>(5);
  const [mode, setMode] = useState<GameMode>("click");
  const [hostNickname, setHostNickname] = useState("");
  const [text, setText] = useState("");
  const [csvPreview, setCsvPreview] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const rawItems = useMemo(() => {
    const fromText = parseTextItems(text);
    return csvPreview ? [...csvPreview, ...fromText] : fromText;
  }, [text, csvPreview]);

  const duplicates = useMemo(() => findDuplicateItems(rawItems), [rawItems]);
  const items = rawItems;

  const needed = requiredItemCount(gridSize);
  const remaining = needed - (duplicates.length > 0 ? 0 : items.length);
  const uniqueCount =
    duplicates.length > 0
      ? new Set(rawItems).size
      : items.length;
  const canStart =
    duplicates.length === 0 &&
    remaining <= 0 &&
    hostNickname.trim().length > 0 &&
    !pending;

  function onCsvFile(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseCsvItems(String(reader.result ?? ""));
      setCsvPreview(parsed);
      setError(null);
    };
    reader.readAsText(file);
  }

  function handleSubmit() {
    setError(null);
    if (duplicates.length > 0) {
      setError(
        `重複している項目があります: ${duplicates.join("、")}`,
      );
      return;
    }
    startTransition(async () => {
      const result = await createRoomAction({
        gridSize,
        items,
        mode,
        hostNickname,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setPlayerId(result.data.room.code, result.data.player.id);
      router.push(`/room/${result.data.room.code}/host`);
    });
  }

  return (
    <div className="panel space-y-8">
      <section className="space-y-3">
        <h2 className="section-title">マスの数</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {GRID_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              className={`choice ${gridSize === size ? "is-active" : ""}`}
              onClick={() => setGridSize(size)}
            >
              {size}×{size}
            </button>
          ))}
        </div>
        <p className="muted text-sm">
          必要項目数: <strong>{needed}</strong>（中央 FREE を除く）
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">ゲームモード</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            className={`choice text-left ${mode === "click" ? "is-active" : ""}`}
            onClick={() => setMode("click")}
          >
            <span className="block font-bold">クリックモード</span>
            <span className="muted text-sm">自己申告でマスを開ける</span>
          </button>
          <button
            type="button"
            className={`choice text-left ${mode === "auto" ? "is-active" : ""}`}
            onClick={() => setMode("auto")}
          >
            <span className="block font-bold">抽選モード</span>
            <span className="muted text-sm">ホストがガラガラ抽選</span>
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">ホストのニックネーム</h2>
        <input
          className="field"
          value={hostNickname}
          onChange={(e) => setHostNickname(e.target.value)}
          placeholder="例: たろう"
          maxLength={20}
        />
      </section>

      <section className="space-y-3">
        <h2 className="section-title">項目入力</h2>
        <p className="note-box">
          ※ 同じ項目を複数回入力しないでください。重複があると同じマスが複数でき、ゲームが正しく進行しません。
        </p>
        <label className="block space-y-2">
          <span className="muted text-sm">
            CSV インポート（1列目を項目として読込）
          </span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="block w-full text-sm"
            onChange={(e) => onCsvFile(e.target.files?.[0] ?? null)}
          />
        </label>
        {csvPreview && (
          <div className="preview-box">
            <p className="mb-2 text-sm font-semibold">
              CSV プレビュー（{csvPreview.length} 件）
            </p>
            <ul className="max-h-32 list-disc space-y-1 overflow-auto pl-5 text-sm">
              {csvPreview.slice(0, 50).map((item, i) => (
                <li key={`${item}-${i}`}>{item}</li>
              ))}
              {csvPreview.length > 50 && (
                <li>…ほか {csvPreview.length - 50} 件</li>
              )}
            </ul>
            <button
              type="button"
              className="btn btn-ghost mt-2"
              onClick={() => setCsvPreview(null)}
            >
              CSV をクリア
            </button>
          </div>
        )}
        <textarea
          className="field min-h-44"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          placeholder={"1行に1項目\n例:\nG/1\n1/1\n◢\nスペア"}
        />
        {duplicates.length > 0 && (
          <p className="error-box">
            重複している項目があります: {duplicates.join("、")}
          </p>
        )}
        <p
          className={`text-sm font-bold ${
            duplicates.length > 0 || remaining > 0
              ? "text-[#f0427b]"
              : "text-[#2f8fff]"
          }`}
        >
          {duplicates.length > 0
            ? `重複あり（ユニーク ${uniqueCount} / 入力 ${rawItems.length}）`
            : `現在 ${items.length} 項目`}
          {duplicates.length === 0 &&
            (remaining > 0
              ? `（あと ${remaining} 個必要）`
              : remaining < 0
                ? `（余剰 ${-remaining} 個は切り捨て）`
                : "（ちょうど揃いました）")}
        </p>
      </section>

      {error && <p className="error-box">{error}</p>}

      <button
        type="button"
        className="btn btn-primary w-full"
        disabled={!canStart}
        onClick={handleSubmit}
      >
        {pending ? "作成中..." : "ゲーム開始（ルーム作成）"}
      </button>
    </div>
  );
}
