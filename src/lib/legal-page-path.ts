export function isLegalPagePath(pathname: string): boolean {
  return /^\/(?:masjidly\/)?(?:privacy|terms)\/?$/.test(pathname);
}
