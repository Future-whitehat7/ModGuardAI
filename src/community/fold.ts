export function detailsShouldOpen(hash: string, foldContainsTarget: boolean) {
  const id = hash.replace(/^#/, '');
  if (!id) return false;
  return foldContainsTarget;
}
