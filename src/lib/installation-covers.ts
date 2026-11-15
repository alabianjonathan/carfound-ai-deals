/** Browser-only cover optimisation; preserve the complete genuine frame. */
export async function optimiseInstallationCover(file: File, width: number): Promise<{ base64: string; contentType: "image/webp"; filename: string }> {
  if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) throw new Error("Choose an image under 10 MB");
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, width / bitmap.width);
    canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Image processing is unavailable");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let result = canvas.toDataURL("image/webp", 0.82);
    for (const quality of [0.72, 0.62, 0.52]) {
      if (result.length * 0.75 <= 100 * 1024) break;
      result = canvas.toDataURL("image/webp", quality);
    }
    if (!result.startsWith("data:image/webp")) throw new Error("This browser cannot optimise WebP covers");
    return { base64: result.split(",")[1] ?? "", contentType: "image/webp", filename: `installation-${width}-${file.name.replace(/\.[^.]+$/, "")}.webp` };
  } finally { bitmap.close(); }
}