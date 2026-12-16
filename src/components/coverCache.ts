export const coverUrls = new Map<string, string>()

export function forgetCover(id: string) {
  const u = coverUrls.get(id)
  if (u) URL.revokeObjectURL(u)
  coverUrls.delete(id)
}
