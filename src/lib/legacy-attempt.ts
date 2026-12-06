/** Counts alone cannot prove an assessment result. This path never writes or rewards. */
export function rejectLegacyAttempt() {
  return Response.json({ error: "This older test-saving method is no longer supported. Submit your selected answers from the test results page." }, { status: 410, headers: { "cache-control": "no-store" } });
}