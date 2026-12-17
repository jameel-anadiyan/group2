"use client";

/**
 * Downloads a generated redesign image with a mandatory visible
 * "AI-generated design concept" corner label baked into the output file
 * (AGENTS.md Responsible AI rule & India IT Rules 2026 alignment).
 */
export async function downloadLabeledConceptImage(args: {
  imageSrc: string;
  filename: string;
  conceptTitle: string;
}): Promise<void> {
  const { imageSrc, filename, conceptTitle } = args;

  const img = new Image();
  img.crossOrigin = "anonymous";

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Could not load concept image for export."));
    img.src = imageSrc;
  });

  const width = img.naturalWidth || 1024;
  const height = img.naturalHeight || 1024;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.drawImage(img, 0, 0, width, height);

  // Corner pill label: "AI-generated design concept"
  const badgeText = "AI-generated design concept · Aurelia Jewel AI";
  const fontSize = Math.max(14, Math.round(width * 0.017));
  ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
  const textWidth = ctx.measureText(badgeText).width;
  const padX = Math.round(fontSize * 0.9);
  const padY = Math.round(fontSize * 0.5);
  const boxW = textWidth + padX * 2;
  const boxH = fontSize + padY * 2;
  const margin = Math.round(width * 0.025);
  const x = width - boxW - margin;
  const y = margin;

  ctx.fillStyle = "rgba(10, 18, 20, 0.86)";
  ctx.strokeStyle = "rgba(201, 164, 106, 0.8)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, boxH / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ECE7DC";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, x + padX, y + boxH / 2);

  // Bottom-left concept title caption
  const caption = `${conceptTitle} — Concept only, not a final price quote`;
  const capSize = Math.max(12, Math.round(width * 0.014));
  ctx.font = `500 ${capSize}px Inter, system-ui, sans-serif`;
  const capW = ctx.measureText(caption).width + padX * 2;
  const capH = capSize + padY * 1.6;
  ctx.fillStyle = "rgba(10, 18, 20, 0.78)";
  ctx.beginPath();
  ctx.roundRect(margin, height - capH - margin, capW, capH, 10);
  ctx.fill();
  ctx.fillStyle = "#C9A46A";
  ctx.fillText(caption, margin + padX, height - capH / 2 - margin);

  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
