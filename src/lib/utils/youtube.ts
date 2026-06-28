export function getEmbedUrl(url: string) {
  if (!url) return "";
  
  // Standard YouTube URL
  const watchRegex = /youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/;
  const watchMatch = url.match(watchRegex);
  if (watchMatch && watchMatch[1]) {
    return `https://www.youtube.com/embed/${watchMatch[1]}`;
  }

  // Short YouTube URL
  const shortRegex = /youtu\.be\/([a-zA-Z0-9_-]+)/;
  const shortMatch = url.match(shortRegex);
  if (shortMatch && shortMatch[1]) {
    return `https://www.youtube.com/embed/${shortMatch[1]}`;
  }

  // YouTube Shorts
  const shortsRegex = /youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/;
  const shortsMatch = url.match(shortsRegex);
  if (shortsMatch && shortsMatch[1]) {
    return `https://www.youtube.com/embed/${shortsMatch[1]}`;
  }

  // Already embedded URL
  if (url.includes("youtube.com/embed/")) {
    return url;
  }

  return url; // fallback to original if not recognized
}
