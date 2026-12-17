# UI Integration Cards — json-render sample

Demonstrates SAP UI Integration Cards rendered inside **@json-render/react** as a single catalog component, composed alongside native layout components (Stack, Heading, Note).

## Install and run

```sh
npm install
npm run dev
```

Vite picks the first free port starting at 5173. Open the URL it prints to the console (e.g. `http://localhost:5173` or whichever port it selects).

## How it works

json-render uses three roles to compose a UI:

| Role | This sample |
|---|---|
| `defineCatalog` (rules) | `src/catalog.tsx` — declares `UiIntegrationCard`, `Stack`, `Heading`, `Note` as catalog entries with Zod schemas |
| `defineRegistry` (React impls) | `buildRegistry()` in `src/catalog.tsx` — maps each catalog entry to its React component |
| `<Renderer spec registry>` | `<Renderer spec={spec} registry={registry} />` in `App.tsx` — renders the spec tree |

The spec is a single self-contained document, `src/spec.json`: the `root` + `elements` tree with every card's whole manifest inline, plus a top-level `state` object for the state-data card. This is what an AI model would emit in one shot.

The `<Renderer>` **must** be wrapped in a `<JSONUIProvider registry={...} initialState={...}>` — it calls `useVisibility()` internally and throws without a provider. The `initialState` prop is where state data (artworks arrays) lives.

### Defining the card in the catalog

`UiIntegrationCard` in `src/UiIntegrationCard.tsx` mounts the `<ui-integration-card>` custom element (from `sap-ui-integration.js`) and sets its `.manifest` JS property directly — no `JSON.stringify`. Navigation and Submit actions are forwarded via the card's `action` DOM event.

The `manifest` prop in the catalog schema is `z.any()`, so any manifest passes through unchanged. It can instead be declared precisely from the card's [json-schema](https://github.com/UI5/manifest/blob/9bebbefd3280e95ed69e652d507c6cae4d6b8994/schema.json#L2090) when the use case needs validation.

## Data handling

There are three options for how the card gets its data:

- The card uses its own data request mechanism, for example a request to a destination.
- The data is inlined in the card definition as static JSON.
- The json-render state is used inside the card.

The card can use its own data handling or the json-render state. State resolves natively: json-render walks `z.any()` props and substitutes `{ $state: "/artworks" }` with the value from `initialState` at that path before the card mounts. No host-side injection is needed.

```ts
// spec.json — sentinel inside the state card's manifest:
"data": { "json": { "artworks": { "$state": "/artworks" } }, "path": "/artworks" }

// App.tsx — the state model comes from the spec's own state block:
<JSONUIProvider registry={registry} initialState={spec.state}>
```

```json
"sap.card": {
	"type": "Table",
	"data": { "json": { "$state": "/artworks" } }
}
```

The card can also use its own request. The Products card requests live data from a Northwind destination; a `sap.ui.integration.Host` resolves the destination name to an absolute URL (see `src/ui5Host.ts`), mirroring how a host application provides destinations. This is the card's own data mechanism, fully integrated into the protocol.

```json
"sap.card": {
	"type": "Table",
	"configuration": { "destinations": { "northwind": { "name": "Northwind_V4" } } },
	"data": { "request": { "url": "{{destinations.northwind}}/Products" }, "path": "/value" }
}
```

## Action handling

There are two options for how card actions are handled:

- The card handles its actions, for the cases where the default behavior is needed.
- The component that mounts the card listens for the `action` event and routes the actions as needed. A Submit can be forwarded with its payload to the agent that produces the UI.

```ts
el.addEventListener("action", (event) => {
  const { type, parameters } = event.detail;
  if (type === "Submit") {
    // forward parameters (the form values) to the agent
  }
});
```

## Sample set

The sample ships five cards: inline-data, state-data, a destination request, a List with a Navigation action, and a Submit form.

| Card | Source |
|---|---|
| Highlights — inline data | Table card with data inlined in the manifest |
| Highlights — state data | Table card whose rows resolve from `initialState` via `{ $state: "/artworks" }` |
| Products — destination data | Table card that requests live data from a Northwind destination resolved by a `sap.ui.integration.Host` |
| List + Navigation | List card with a Navigation action, data inlined; clicking an item shows a toast |
| Acquisition form (Submit) | Object card with a Submit action; the form values are sent to the agent and its response shows as a toast |

> **Note — simulated agent:** `runAgent` in `src/simulated-agent.ts` is a local simulation (fake latency, random reference id, no real backend). It stands in for a real server-side AI agent that would handle card actions in production. Action feedback is shown as a transient toast.

## Versions

This sample targets:

| Package | Version |
|---|---|
| `@json-render/core` | 0.21.3 |
| `@json-render/react` | 0.21.3 |
| `zod` | 4 (^4.6.7) |

These are fast-moving pre-1.0 libraries. APIs may change across minor versions.

## Further reading

Documented in the [OpenUI5 Card Explorer](https://ui5.sap.com/test-resources/sap/ui/integration/demokit/cardExplorer/webapp/index.html) under Integrate > Generative UI.

## How to obtain support

[Create an issue](https://github.com/SAP-samples/ui-integration-cards-json-render/issues) in this repository if you find a bug or have questions about the content.

For additional support, [ask a question in SAP Community](https://answers.sap.com/questions/ask.html).

## Contributing

If you wish to contribute code, offer fixes or improvements, please send a pull request. Due to legal reasons, contributors will be asked to accept a DCO when they create the first pull request to this project. This happens in an automated fashion during the submission process. SAP uses [the standard DCO text of the Linux Foundation](https://developercertificate.org/).

## License

[![REUSE status](https://api.reuse.software/badge/github.com/SAP-samples/ui-integration-cards-json-render)](https://api.reuse.software/info/github.com/SAP-samples/ui-integration-cards-json-render)

Copyright 2026 SAP SE or an SAP affiliate company and ui-integration-cards-json-render contributors. Please see our [LICENSE](LICENSE) for copyright and license information. Detailed information including third-party components and their licensing/copyright information is available [via the REUSE tool](https://api.reuse.software/info/github.com/SAP-samples/ui-integration-cards-json-render).
