import { NATIVE_DEFERENCE_COMMUNITY_IDS, livePublishedCommunities } from "@/lib/communities/briefs";
import { briefOptions } from "@/lib/communities/brief-options";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const entries = await livePublishedCommunities();
    return Response.json(briefOptions(entries, NATIVE_DEFERENCE_COMMUNITY_IDS), { headers });
  } catch {
    // A static directory can include withdrawn items. Never offer those as verified sources.
    return Response.json([], { status: 503, headers });
  }
}
