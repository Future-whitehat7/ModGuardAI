export function tokenFromPaste(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const url = new URL(trimmed);
    return url.searchParams.get('c') || url.hash.replace(/^#/, '');
  } catch {
    return trimmed;
  }
}
