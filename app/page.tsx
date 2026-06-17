"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";
import { useRouter } from "next/navigation";
import MemoryNoise from "./components/MemoryNoise";

export default function Home() {
  const router = useRouter();

  const [artist, setArtist] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [result, setResult] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(false);

  useEffect(() => {
    fetch("/archive_summary.csv")
      .then((res) => res.text())
      .then((text) => {
        const parsed = Papa.parse(text, {
          header: true,
          skipEmptyLines: true,
        });

        setData(parsed.data as any[]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const search = () => {
    if (!artist.trim()) return;

    const keyword = artist.trim().toLowerCase();

    const filtered = data.filter((item: any) =>
      (item.artist ?? "").toLowerCase().includes(keyword)
    );

    setResult(filtered);
    setActive(true);

    window.dispatchEvent(new Event("custom-search"));
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-white">

      {/* background */}
      <div className="absolute inset-0 z-0">
        <MemoryNoise />
      </div>

      <div className="absolute inset-0 bg-white/30 z-0" />

      {/* UI */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-black">

        {/* 🔥 타이틀 */}
        <div className="text-center mb-14">

          <h2 className="parasitype text-xs tracking-[0.35em] opacity-40 mb-3">
            100 PRESENT MOMENTS
          </h2>

          <h1 className="sanjuk text-5xl tracking-[0.15em] font-light opacity-70">
            100개의 현재
          </h1>

        </div>

        {/* input */}
        <input
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
          placeholder="작가명을 입력하세요"
          className="w-full max-w-md border-b border-black/30 bg-transparent py-4 text-center outline-none placeholder-black/30"
        />

        <div
          onClick={search}
          className="mt-8 text-xs tracking-[0.25em] opacity-50 cursor-pointer hover:opacity-80 transition"
        >
          현재 검색
        </div>

        {loading && (
          <p className="text-black/40 mt-6 text-xs">
            loading...
          </p>
        )}

        {/* results */}
        {active && (
          <div className="mt-14 w-full max-w-md space-y-10">

            {result.map((item: any, i: number) => (
              <div
                key={i}
                onClick={() =>
                  router.push(`/detail/${encodeURIComponent(item.artist)}`)
                }
                className="cursor-pointer transition-opacity duration-300 hover:opacity-50"
              >
                <p className="text-sm text-black/70">
                  {item.artist || "unknown"}
                </p>

                <p className="text-xs text-black/30 mt-1">
                  {item.location}
                </p>

                <p className="text-sm mt-4 text-black/80 leading-7 whitespace-pre-line">
                  {item.feeling}
                </p>
              </div>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}