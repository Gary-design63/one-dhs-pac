/** Exact paths only. Existing query-driven, administrative, and detail routes stay with the full application. */
export const paths = {
  home: "/",
  work: "/work",
  // Keep the division's legacy /areas redirect to Begin with equity intact.
  areas: "/across-dhs",
  start: "/start",
  communities: "/minnesota-communities",
  leadership: "/learn/leadership",
  learn: "/learn",
  workplace: "/one-dsd/workplace",
  topics: "/topics",
  inside: "/one-dsd/amplify/inside-dsd",
  amplify: "/one-dsd/amplify",
  library: "/library",
  practice: "/one-dsd/workplace/practice",
} as const;
export type View = keyof typeof paths;
export const views = Object.keys(paths) as View[];
export const viewOf = (path: string) =>
  views.find((key) => paths[key] === path);
export const navigation: [View, string][] = [
  ["home", "Home"],
  ["work", "Your work"],
  ["areas", "Across DHS"],
  ["learn", "Learn"],
  ["leadership", "Leadership"],
  ["workplace", "Workplace"],
  ["communities", "Communities"],
  ["topics", "Topics A–Z"],
];

export const resources: [string, string][] = [
  ["Begin with equity", paths.start],
  ["Culture Navigator", "/culture-navigator"],
  ["Library", paths.library],
  ["Culture Calendar", "/calendar"],
  ["Audio library", "/audio-library"],
  ["How to use this site", "/user-guide"],
  ["Support", "/support"],
];
