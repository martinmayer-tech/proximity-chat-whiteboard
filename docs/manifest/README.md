# Doc manifests

Each file under `docs/` has one manifest in this folder. The manifest fixes the scope and rules of the doc.
Read the manifest before you edit a doc. `manifest.schema.json` describes each field.
A manifest with `mode: starter` reports breaches as warnings. Rewrite the doc, then remove that key.

## Docs

- `docs/adr/`: decision records, one decision per file.
- `docs/quirks.md`: departures from the plan or the pack rules.
- `docs/about.md`: the product version.
- `docs/architecture-overview.md`: components, communication, and data ownership.
- `docs/component-registry.md`: the component list.
- `docs/dependency-graph.md`: dependency direction between components.
- `docs/decisions-index.md`: the list of decision records.
- `docs/api-index.md`: public interfaces.
