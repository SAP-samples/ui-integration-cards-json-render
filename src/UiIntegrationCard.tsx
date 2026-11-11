import { createElement, useEffect, useRef, useState } from "react";
import { runAgent } from "./simulated-agent";
import { attachHost } from "./ui5Host";
import "./UiIntegrationCard.css";

// Declare the SAP UI5 custom element for JSX.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "ui-integration-card": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}

/**
 * Mounts a SAP UI Integration Card (`<ui-integration-card>` from
 * sap-ui-integration.js) and wires its action/navigation events.
 *
 * The manifest travels verbatim as a JS property (not stringified attribute)
 * so object manifests work without re-parse.
 *
 * @example
 * <UiIntegrationCard manifest={inlineManifest} onNavigate={openDetails} />
 */
export function UiIntegrationCard({
  manifest,
  onNavigate,
  onAgentLog,
}: {
  manifest?: unknown;
  onNavigate?: (id: string | null, params: Record<string, unknown>) => void;
  onAgentLog?: (line: string) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<{ kind: "pending" | "ok" | "error"; text: string } | null>(null);

  // Mount the manifest as a JS property via ref (not a stringified attribute).
  // Attach the host first and await it, so a card that requests a destination
  // can resolve it before the manifest assignment kicks off the data request.
  useEffect(() => {
    const el = ref.current as (HTMLElement & { manifest?: unknown }) | null;
    if (!el || !manifest) return;
    let cancelled = false;
    void attachHost(el).then(() => {
      if (!cancelled) el.manifest = manifest;
    });
    return () => {
      cancelled = true;
    };
  }, [manifest]);

  // Wire the action event: route Navigation to onNavigate, Submit to runAgent.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    async function handleAction(event: Event) {
      const detail = (event as CustomEvent).detail ?? {};
      // Public shape puts type/parameters on detail directly; this bundle nests under mParameters.
      const mp = (detail.mParameters ?? detail) as Record<string, unknown>;
      const type = mp["type"] as string | undefined;
      const parameters = (mp["parameters"] ?? {}) as Record<string, unknown>;

      if (type === "Navigation") {
        onNavigate?.((parameters["artworkId"] as string | null) ?? null, parameters);
        return;
      }
      if (type === "Submit") {
        setStatus({ kind: "pending", text: "Sending to agent..." });
        const res = await runAgent({ type, parameters });
        setStatus({ kind: res.ok ? "ok" : "error", text: res.message });
        onAgentLog?.(res.message);
      }
    }

    el.addEventListener("action", handleAction);
    return () => el.removeEventListener("action", handleAction);
  }, [onNavigate, onAgentLog]);

  return (
    <div className="uic-host">
      {createElement("ui-integration-card", { ref })}
      {status ? (
        <div className={`uic-status uic-status--${status.kind}`} role="status">
          {status.text}
        </div>
      ) : null}
    </div>
  );
}
