export function getDiceBearAvatarUrl(seed: string): string {
  const normalizedSeed = encodeURIComponent(seed || "recurly-user");
  return `https://api.dicebear.com/11.x/notionists/png?seed=${normalizedSeed}&backgroundColor=fff9e3&size=160`;
}
