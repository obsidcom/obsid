/**
 * External integrations registry. None are connected yet; the Settings page lists these
 * as "Not available yet" and lets users ask to be notified.
 */
export const integrations = [
  { key: "calendar", name: "Calendar", description: "Let agents read availability and propose times." },
  { key: "storage", name: "Cloud storage", description: "Use documents from your storage in the workspace." },
  { key: "chat", name: "Team chat", description: "Send agent results to a team channel." },
  { key: "code", name: "Code hosting", description: "Let developer agents read repositories." },
] as const;
