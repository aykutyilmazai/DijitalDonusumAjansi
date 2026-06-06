import React, { useState } from "react";

import { exportToCanvas } from "@excalidraw/utils/export";

import type { NonDeletedExcalidrawElement } from "@excalidraw/element/types";

import { t } from "../i18n";

import { Dialog } from "./Dialog";
import { FilledButton } from "./FilledButton";

import "./ExportDialog.scss";

import type { ActionManager } from "../actions/manager";

import type { ExportOpts, BinaryFiles, UIAppState } from "../types";

export type ExportCB = (
  elements: readonly NonDeletedExcalidrawElement[],
  scale?: number,
) => void;

// A4 in points at 72 dpi
const A4_WIDTH_PT = 595;
const A4_HEIGHT_PT = 842;

function buildPdf(jpegBytes: Uint8Array, imgW: number, imgH: number): Uint8Array {
  const enc = new TextEncoder();

  // Choose portrait or landscape A4 based on image aspect ratio
  const landscape = imgW > imgH;
  const pageW = landscape ? A4_HEIGHT_PT : A4_WIDTH_PT;
  const pageH = landscape ? A4_WIDTH_PT : A4_HEIGHT_PT;

  // Scale image to fit page with 20pt margin
  const margin = 20;
  const availW = pageW - margin * 2;
  const availH = pageH - margin * 2;
  const scale = Math.min(availW / imgW, availH / imgH);
  const drawW = Math.round(imgW * scale);
  const drawH = Math.round(imgH * scale);
  const drawX = Math.round((pageW - drawW) / 2);
  const drawY = Math.round((pageH - drawH) / 2);

  const streamBody = `q ${drawW} 0 0 ${drawH} ${drawX} ${drawY} cm /Im1 Do Q`;
  const obj1 = enc.encode("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  const obj2 = enc.encode("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  const obj3 = enc.encode(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Contents 4 0 R /Resources << /XObject << /Im1 5 0 R >> >> >>\nendobj\n`,
  );
  const obj4 = enc.encode(
    `4 0 obj\n<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream\nendobj\n`,
  );
  const obj5Head = enc.encode(
    `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
  );
  const obj5Tail = enc.encode("\nendstream\nendobj\n");
  const header = enc.encode("%PDF-1.4\n");

  // Compute xref offsets
  const off1 = header.length;
  const off2 = off1 + obj1.length;
  const off3 = off2 + obj2.length;
  const off4 = off3 + obj3.length;
  const off5 = off4 + obj4.length;
  const xrefStart = off5 + obj5Head.length + jpegBytes.length + obj5Tail.length;

  const pad = (n: number) => String(n).padStart(10, "0");
  const xref = enc.encode(
    `xref\n0 6\n0000000000 65535 f \n${pad(off1)} 00000 n \n${pad(off2)} 00000 n \n${pad(off3)} 00000 n \n${pad(off4)} 00000 n \n${pad(off5)} 00000 n \n`,
  );
  const trailer = enc.encode(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`,
  );

  const total =
    header.length +
    obj1.length +
    obj2.length +
    obj3.length +
    obj4.length +
    obj5Head.length +
    jpegBytes.length +
    obj5Tail.length +
    xref.length +
    trailer.length;

  const out = new Uint8Array(total);
  let pos = 0;
  for (const chunk of [header, obj1, obj2, obj3, obj4, obj5Head, jpegBytes, obj5Tail, xref, trailer]) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

async function getJpegBytes(canvas: HTMLCanvasElement): Promise<{ bytes: Uint8Array; w: number; h: number }> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) { reject(new Error("Canvas toBlob failed")); return; }
        blob.arrayBuffer().then((buf) => {
          resolve({ bytes: new Uint8Array(buf), w: canvas.width, h: canvas.height });
        });
      },
      "image/jpeg",
      0.92,
    );
  });
}

const exportAsPdf = async (
  elements: readonly NonDeletedExcalidrawElement[],
  appState: UIAppState,
  files: BinaryFiles,
) => {
  const canvas = await exportToCanvas({
    elements,
    appState: {
      ...appState,
      exportBackground: true,
      exportWithDarkMode: false,
    },
    files,
    exportPadding: 16,
  });

  const { bytes, w, h } = await getJpegBytes(canvas);
  const pdfBytes = buildPdf(bytes, w, h);

  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${appState.name || "excalidraw"}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const JSONExportModal = ({
  elements,
  appState,
  files,
  onCloseRequest,
}: {
  appState: UIAppState;
  files: BinaryFiles;
  elements: readonly NonDeletedExcalidrawElement[];
  actionManager: ActionManager;
  onCloseRequest: () => void;
  exportOpts: ExportOpts;
  canvas: HTMLCanvasElement;
  setAppState: React.Component<any, UIAppState>["setState"];
}) => {
  const [isExporting, setIsExporting] = useState(false);

  const handlePdfExport = async () => {
    setIsExporting(true);
    try {
      await exportAsPdf(elements, appState, files);
      onCloseRequest();
    } catch {
      // silent
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="ExportDialog ExportDialog--json">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
          padding: "2rem 1rem 1rem",
        }}
      >
        <svg
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
            stroke="#6965db"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 2V8H20"
            stroke="#6965db"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 18V12"
            stroke="#6965db"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 15L12 18L15 15"
            stroke="#6965db"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div style={{ textAlign: "center" }}>
          <h3
            style={{
              fontSize: "1.1rem",
              fontWeight: 600,
              marginBottom: "0.5rem",
              color: "var(--text-primary-color)",
            }}
          >
            PDF olarak kaydet
          </h3>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-primary-color)",
              opacity: 0.7,
              maxWidth: "320px",
            }}
          >
            Çiziminizi A4 PDF dosyası olarak bilgisayarınıza indirin.
          </p>
        </div>
        <FilledButton
          size="large"
          label={isExporting ? "Hazırlanıyor..." : "PDF İndir"}
          onClick={handlePdfExport}
          disabled={isExporting}
        />
      </div>
    </div>
  );
};

export const JSONExportDialog = ({
  elements,
  appState,
  files,
  actionManager,
  exportOpts,
  canvas,
  setAppState,
}: {
  elements: readonly NonDeletedExcalidrawElement[];
  appState: UIAppState;
  files: BinaryFiles;
  actionManager: ActionManager;
  exportOpts: ExportOpts;
  canvas: HTMLCanvasElement;
  setAppState: React.Component<any, UIAppState>["setState"];
}) => {
  const handleClose = React.useCallback(() => {
    setAppState({ openDialog: null });
  }, [setAppState]);

  return (
    <>
      {appState.openDialog?.name === "jsonExport" && (
        <Dialog onCloseRequest={handleClose} title={t("buttons.export")}>
          <JSONExportModal
            elements={elements}
            appState={appState}
            setAppState={setAppState}
            files={files}
            actionManager={actionManager}
            onCloseRequest={handleClose}
            exportOpts={exportOpts}
            canvas={canvas}
          />
        </Dialog>
      )}
    </>
  );
};
