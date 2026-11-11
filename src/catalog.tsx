import { defineCatalog } from "@json-render/core";
import { defineRegistry, schema } from "@json-render/react";
import { z } from "zod";
import { UiIntegrationCard } from "./UiIntegrationCard";

// Catalog: native layout components + UiIntegrationCard (the SAP card).
// The card is one entry alongside Heading/Note/Stack, so a spec can compose them.
export const catalog = defineCatalog(schema, {
  components: {
    Stack: {
      props: z.object({ gap: z.enum(["sm", "md", "lg"]).default("md") }),
      slots: ["default"],
    },
    Heading: { props: z.object({ text: z.string() }) },
    Note: { props: z.object({ text: z.string() }) },
    UiIntegrationCard: {
      props: z.object({
        // The card manifest. Loose here (z.any) so any manifest passes through
        // unchanged; it can be declared precisely from the card json-schema when
        // the use case needs validation.
        manifest: z.any().optional(),
      }),
    },
  },
  actions: {},
});

const GAP = { sm: 8, md: 16, lg: 28 } as const;

/**
 * Build a component registry bound to the given action callbacks.
 *
 * @example
 * const registry = buildRegistry({ onNavigate, onAgentLog });
 */
export function buildRegistry({
  onNavigate,
  onAgentLog,
}: {
  onNavigate?: (id: string | null, params: Record<string, unknown>) => void;
  onAgentLog?: (line: string) => void;
}) {
  const { registry } = defineRegistry(catalog, {
    components: {
      Stack: ({ props, children }: { props: { gap: "sm" | "md" | "lg" }; children?: React.ReactNode }) => (
        <div style={{ display: "flex", flexDirection: "column", gap: GAP[props.gap] }}>
          {children}
        </div>
      ),
      Heading: ({ props }: { props: { text: string } }) => (
        <h2 style={{ margin: 0, font: "600 20px/1.3 system-ui" }}>{props.text}</h2>
      ),
      Note: ({ props }: { props: { text: string } }) => (
        <p style={{ margin: 0, color: "#6b6375", maxWidth: 560 }}>{props.text}</p>
      ),
      UiIntegrationCard: ({ props }: { props: { manifest?: unknown } }) => (
        <UiIntegrationCard
          manifest={props.manifest}
          onNavigate={onNavigate}
          onAgentLog={onAgentLog}
        />
      ),
    },
    actions: {},
  });

  return registry;
}
