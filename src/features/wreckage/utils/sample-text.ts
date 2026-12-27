/** Packed as x, y, alpha per visible pixel, in page coordinates. */
export type TextSample = { data: Float32Array; count: number };

/**
 * Reads the pixels of an element's text. Each character is drawn where the
 * browser laid it out, so wrapping, kerning and letter spacing all match.
 */
export const sampleText = (element: HTMLElement, dpr: number): TextSample => {
  const bounds = element.getBoundingClientRect();
  // Snap to device pixels so the particles land exactly on the real glyphs.
  const left = Math.floor(bounds.left * dpr) / dpr;
  const top = Math.floor(bounds.top * dpr) / dpr;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(bounds.width * dpr) + 2;
  canvas.height = Math.ceil(bounds.height * dpr) + 2;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return { data: new Float32Array(), count: 0 };

  const style = getComputedStyle(element);
  context.scale(dpr, dpr);
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  context.fillStyle = "#fff";
  const { fontBoundingBoxAscent: ascent } = context.measureText("x");

  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.nodeValue ?? "";
    for (let i = 0; i < text.length; i++) {
      range.setStart(walker.currentNode, i);
      range.setEnd(walker.currentNode, i + 1);
      const box = range.getBoundingClientRect();
      context.fillText(text.charAt(i), box.left - left, box.top - top + ascent);
    }
  }

  const { width, height } = canvas;
  const pixels = context.getImageData(0, 0, width, height).data;
  const data = new Float32Array(width * height * 3);
  let count = 0;

  // Column by column, so neighbouring particles stay neighbours in the next headline.
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      const alpha = pixels[(y * width + x) * 4 + 3] ?? 0;
      if (alpha < 8) continue;
      data[count * 3] = left + window.scrollX + x / dpr;
      data[count * 3 + 1] = top + window.scrollY + y / dpr;
      data[count * 3 + 2] = alpha / 255;
      count++;
    }
  }

  return { data: data.subarray(0, count * 3), count };
};
