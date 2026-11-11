// Simulated server-side AI agent for the json-render sample.
//
// Card actions (e.g. form Submit) are forwarded here instead of being
// executed by the host, mirroring how a real deployment delegates action
// intent to a backend agent or LLM. This module fakes that backend so the
// demo runs end to end without a real server.

/**
 * Handle an action forwarded from a rendered card.
 *
 * @param action - the action payload
 * @param action.type - card action type, e.g. "Submit" or "Navigation"
 * @param action.parameters - the action payload (form values, ids, ...)
 * @returns result with ok flag and human-readable message
 *
 * @example
 * const res = await runAgent({ type: "Submit", parameters: { artworkTitle: "X" } });
 * // res.message -> "Proposal for "X" logged for curatorial review…"
 */
export async function runAgent(action: {
  type: string;
  parameters?: Record<string, unknown>;
}): Promise<{ ok: boolean; message: string; echo: Record<string, unknown> }> {
  // Fake network + reasoning latency so the UI shows a pending state.
  await new Promise((r) => setTimeout(r, 700));

  const { type, parameters = {} } = action;

  if (type === "Submit") {
    const title = ((parameters["artworkTitle"] as string) || "").trim();
    if (!title) {
      return {
        ok: false,
        message: "The agent rejected the proposal: an artwork title is required.",
        echo: parameters,
      };
    }
    const ref = "ACQ-" + Math.floor(1000 + Math.random() * 9000);
    const dept = (parameters["department"] as string) || "unassigned";
    const priority = (parameters["priority"] as string) || "medium";
    return {
      ok: true,
      message:
        `Agent accepted proposal ${ref}: "${title}" routed to ${dept} ` +
        `at ${priority} priority. A curator will review it.`,
      echo: parameters,
    };
  }

  // Any other action type — just acknowledge it.
  return {
    ok: true,
    message: `Agent handled a "${type}" action.`,
    echo: parameters,
  };
}

