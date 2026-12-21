export type CourseImage = {
  role: "front_cover" | "back_cover" | "material";
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  data: string;
};

// Six images at this size stay below the AI endpoint's 15 MB base64 limit.
const MAX_IMAGE_BYTES = 1_500_000;
const MAX_SOURCE_BYTES = 20_000_000;

async function shrinkImage(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare this photo.");
    const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
    for (const [limit, quality] of [[2000, 0.85], [1800, 0.78], [1600, 0.72], [1400, 0.68], [1200, 0.62]]) {
      const scale = Math.min(1, limit / longestSide);
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (!blob) throw new Error("Could not prepare this photo.");
      if (blob.size <= MAX_IMAGE_BYTES) return blob;
    }
    throw new Error(`${file.name} could not be made small enough. Choose a clearer, smaller photo.`);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function encodeCourseImage(file: File, role: CourseImage["role"]): Promise<CourseImage> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Use JPG, PNG, or WebP images.");
  }
  if (file.size > MAX_SOURCE_BYTES) throw new Error(`${file.name} is larger than 20 MB. Choose a smaller photo.`);
  const image = file.size > MAX_IMAGE_BYTES ? await shrinkImage(file) : file;
  const bytes = new Uint8Array(await image.arrayBuffer());
  let binary = "";
  for (let start = 0; start < bytes.length; start += 32_768) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 32_768));
  }
  return { role, mimeType: image.type as CourseImage["mimeType"], data: btoa(binary) };
}
