"use client";

import { useEffect, useState } from "react";
import Papa from "papaparse";
import { useParams, useRouter } from "next/navigation";

export default function Detail() {
  const params = useParams();
  const router = useRouter();

  const artist = decodeURIComponent(params.artist as string);

  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [showImage, setShowImage] = useState(false);
  const [showText, setShowText] = useState(false);
  const [shatter, setShatter] = useState(false);

  useEffect(() => {
    fetch("/archive_detail.csv")
      .then((res) => res.text())
      .then((text) => {
        const parsed = Papa.parse(text, {
          header: true,
          delimiter: ";",
          skipEmptyLines: true,
        });

        const rows = parsed.data as any[];

        const found = rows.find((row) => {
          return (
            row.artist &&
            row.artist.toString().trim() === artist.trim()
          );
        });

        setLoading(false);

        setShowImage(false);
        setShowText(false);
        setShatter(false);

        if (!found) {
          setItem(null);
          return;
        }

        setItem(found);

        if (found.image && found.image.trim() !== "") {
          setShowImage(true);

          setTimeout(() => {
            setShowImage(false);
            setShowText(true);
          }, 1750);
        } else {
          setShowText(true);
        }
      })
      .catch(() => setLoading(false));
  }, [artist]);

  useEffect(() => {
    if (!showText) return;

    const start = setTimeout(() => {
      setShatter(true);
    }, 3500);

    const exit = setTimeout(() => {
      router.push("/");
    }, 9000);

    return () => {
      clearTimeout(start);
      clearTimeout(exit);
    };
  }, [showText, router]);

  const renderText = (text: string) => {
    return text.split("").map((char, i) => {
      const delay = Math.random() * 2.2;

      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            transform: "none",
            opacity: shatter ? 0 : 1,
            transition: "opacity 3s ease",
            transitionDelay: `${delay}s`,
          }}
        >
          {char}
        </span>
      );
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white">
        <p>Loading...</p>
      </main>
    );
  }

  if (!item) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white">
        <p>데이터 없음</p>
      </main>
    );
  }

  const hasImage = item.image && item.image.trim() !== "";

  return (
    <main className="min-h-screen bg-white flex items-center justify-center">

      {/* 이미지 */}
      {showImage && hasImage ? (
        <img
          src={`/intro/${item.image}`}
          className="max-w-5xl max-h-[90vh] object-contain"
          alt=""
        />
      ) : null}

      {/* 텍스트 */}
      {showText && (
        <div className="max-w-3xl px-10">
          <h1 className="text-4xl font-light mb-8">
            {renderText(item.artist || "")}
          </h1>

          <p className="text-gray-500 mb-8">
            {renderText(item.location || "")}
          </p>

          {/* 🔥 핵심 수정: 하이픈 + 줄바꿈 안정화 */}
          <pre className="whitespace-pre-wrap leading-8 text-base break-keep hyphens-none [word-break:keep-all]">
            {renderText(item.Detail || "")}
          </pre>
        </div>
      )}

    </main>
  );
}