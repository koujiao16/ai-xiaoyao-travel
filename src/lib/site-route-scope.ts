/** Keep working tools outside the public marketing theme. Match path segments, not prefixes. */
export function isInternalToolPath(pathname: string) {
  return ["/admin", "/baojia", "/xingcheng"].some(root => pathname === root || pathname.startsWith(`${root}/`));
}
export function isHomePath(pathname: string) {
  return pathname === "/" || pathname === "/zh" || pathname === "/zh/";
}
