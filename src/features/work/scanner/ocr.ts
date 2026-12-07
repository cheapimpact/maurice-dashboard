"use client";

import type { Worker } from "tesseract.js";
import type { Box, OcrLine } from "./spktnp";

/**
 * On-device OCR: the page is drawn to a canvas (PDFs via PDF.js) and read by Tesseract in a web worker.
 * Nothing is uploaded; only the OCR engine and Indonesian/English language files are downloaded
 * once from jsDelivr and then cached by the browser.
 */

export type Progress = { stage: "loading" | "reading"; value: number };

const TARGET_WIDTH = 2000;

let worker: Promise<Worker> | null = null;
let report: ((progress: Progress) => void) | null = null;

function getWorker() {
  worker ??= import("tesseract.js").then(({ createWorker }) =>
    createWorker(["ind", "eng"], 1, {
      logger: (m) => report?.({ stage: m.status === "recognizing text" ? "reading" : "loading", value: m.progress }),
    }),
  );
  return worker;
}

const isPdf = (file: File) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);

/** First page of a PDF, or the image, drawn at about 2000 px wide (≈ 240 dpi for A4). */
async function toCanvas(file: File): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  if (isPdf(file)) {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
    try {
      const page = await (await task.promise).getPage(1);
      const viewport = page.getViewport({ scale: TARGET_WIDTH / page.getViewport({ scale: 1 }).width });
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      await page.render({ canvas, viewport, background: "#ffffff" }).promise;
      return canvas;
    } finally {
      await task.destroy();
    }
  }
  const image = await createImageBitmap(file);
  const scale = Math.min(Math.max(TARGET_WIDTH / image.width, 1), 2.5);
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas;
}

export async function readDocument(file: File, onProgress: (progress: Progress) => void) {
  const canvas = await toCanvas(file);
  const ocr = await getWorker();
  report = onProgress;
  try {
    const { data } = await ocr.recognize(canvas, {}, { blocks: true });
    const lines: OcrLine[] = (data.blocks ?? []).flatMap((block) =>
      block.paragraphs.flatMap((paragraph) =>
        paragraph.lines.map((line) => ({
          text: line.text.trim(),
          bbox: line.bbox,
          words: line.words.map((word) => ({ text: word.text, bbox: word.bbox })),
        })),
      ),
    );
    return { canvas, lines };
  } finally {
    report = null;
  }
}

/** Reads small areas of the page one by one as single lines: the page layout step sometimes skips a table cell. */
export async function readLines(canvas: HTMLCanvasElement, boxes: readonly Box[]): Promise<string[]> {
  if (!boxes.length) return [];
  const [ocr, { PSM }] = await Promise.all([getWorker(), import("tesseract.js")]);
  await ocr.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_LINE });
  try {
    const texts: string[] = [];
    for (const box of boxes) {
      const left = Math.max(Math.round(box.x0), 0);
      const top = Math.max(Math.round(box.y0), 0);
      const width = Math.min(Math.round(box.x1), canvas.width) - left;
      const height = Math.min(Math.round(box.y1), canvas.height) - top;
      const { data } = await ocr.recognize(canvas, { rectangle: { left, top, width, height } });
      texts.push(data.text.trim());
    }
    return texts;
  } finally {
    await ocr.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
  }
}

/** A crop of the page, with its size in pixels. The page is drawn at about 2x print size. */
export type Crop = { src: string; width: number; height: number };

/** A padded crop of the page as an image URL, for comparing a guess with the scan. */
export function crop(canvas: HTMLCanvasElement, box: Box | undefined, pad = 10): Crop | undefined {
  if (!box) return undefined;
  const x = Math.max(box.x0 - pad, 0);
  const y = Math.max(box.y0 - pad, 0);
  const width = Math.min(box.x1 + pad, canvas.width) - x;
  const height = Math.min(box.y1 + pad, canvas.height) - y;
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  out.getContext("2d")!.drawImage(canvas, x, y, width, height, 0, 0, width, height);
  return { src: out.toDataURL("image/png"), width, height };
}
