import "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { requireAuthFromRequest } from "@/lib/require-auth-http";
import { rejectLegacyAttempt } from "@/lib/legacy-attempt";

// Retained URL for old clients; never trust client-computed counts or grant XP.
export const Route = createFileRoute("/api/record-attempt")({
  server: { handlers: { POST: async ({ request }: { request: Request }) => {
    const auth = await requireAuthFromRequest(request);
    if (auth instanceof Response) return auth;
    return rejectLegacyAttempt();
  } } },
});
