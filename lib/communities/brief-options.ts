import type { CommunityEntry } from "./briefs";

export type BriefOption = CommunityEntry & { href: string; defer: boolean };

/** Build same-site links only from the current published resource list. No profile aliases. */
export function briefOptions(entries: CommunityEntry[], deferIds: readonly string[]): BriefOption[] {
  return entries.flatMap(({ id, title }) =>
    /^[a-z0-9-]{1,80}$/.test(id) && title.trim()
      ? [{ id, title, href: `/r/community-${id}#full-brief`, defer: deferIds.includes(id) }]
      : []
  );
}
