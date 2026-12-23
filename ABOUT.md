---
documentationVersion: 1
visuallyjsVersion: 2
ready: true
---

# Sankey in Angular

Visualise shipment volumes with an interactive Sankey chart featuring dynamic pivoting by carrier or transit mode, colour-coded flows, proportional link widths, interactive tooltips and Mermaid import/export. The same approach can be applied to energy distribution, financial flows, resource allocation and other flow-based datasets.

> **For coding agents.** This guide explains how the starter works and where to make changes. If you already have it running, jump to [Architecture](#architecture).

## Architecture

`App` owns a dataset signal, a load-failure signal and the selected pivot. The chart and [Mermaid dialog](src/app/mermaid-modal.ts) receive the same data. Angular handles the exchange between these siblings through the parent template.

## Project structure

- [Root component](src/app/app.ts) defines `App`.
- [Template](src/app/app.html) binds the displayed controls and views.
- [mermaid-codec.js](src/app/mermaid-codec.js) — the codec translates the flow data for the Mermaid modal.

## Initialisation

Install the [dependencies](package.json), including `@visuallyjs/browser-ui-angular`, and run `npm start`. [main.ts](src/main.ts) calls `bootstrapApplication` with `App`. [Global styles](src/styles.css) load through the Angular CLI. Serve the public directory at the site root so the initial dataset resolves.

## Data model

The first flow in the [sample shipments](public/dataset.json) connects a supplier and its destination.

```json
{
  "source": "S1",
  "target": "P1",
  "data": {
    "value": 500,
    "label": "Chips",
    "transitMode": "Air",
    "carrier": "FedEx"
  }
}
```

Edges refer to supplier and destination IDs. For example, the first shipment carries its volume, transit mode and carrier under its data property. Node names supply the labels displayed in the diagram.

## Rendering

The constructor fetches the JSON. The template waits for the dataset signal before creating `vjs-sankey-chart` and its controls. A rejected fetch or JSON parse sets the failure signal and displays an alert. The options colour flows by their endpoints and label values in units.

## User interactions

Select Carrier. The change handler assigns the current option value to `pivot`. Angular passes the new grouping to the chart while retaining the dataset. Choose No pivot to clear the grouping.

## Custom functionality

The codec exports names and volumes. Import reconstructs nodes by name, so original IDs and carrier metadata can be lost. The dialog rejects input with no valid flows. Otherwise it emits parsed data before displaying warnings. The parent clears the pivot and replaces the dataset, even after a partial parse.

## Extending the application

Add a region property to the shipment records and a matching option in the selector. Compare the grouped view with direct flows. Import a valid flow plus a malformed row and check that the warning appears and grouping returns to No pivot.

## Related documentation

See [Building a chart](https://visuallyjs.com/docs/charts/building-a-chart?lib=angular) for Angular component setup and [Chart CSS](https://visuallyjs.com/docs/charts/css?lib=angular) for styling.
