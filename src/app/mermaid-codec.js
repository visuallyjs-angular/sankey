function escapeCsvField(val) {
    const s = String(val ?? "").trim();
    if (/[",\r\n]/.test(s)) {
        return `"${s.replace(/"/g, "\"\"")}"`;
    }
    return s;
}

function parseCsvLine(line) {
    const fields = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inQuotes) {
            if (ch === "\"") {
                if (line[i + 1] === "\"") {
                    current += "\"";
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                current += ch;
            }
        } else if (ch === "\"") {
            inQuotes = true;
        } else if (ch === ",") {
            fields.push(current.trim());
            current = "";
        } else {
            current += ch;
        }
    }
    fields.push(current.trim());
    return fields;
}

/**
 * Exports a VisuallyJS Sankey JSON dataset (`{ nodes, edges }`)
 * to Mermaid `sankey-beta` syntax.
 */
export function exportMermaid(json) {
    const nodes = Array.isArray(json?.nodes) ? json.nodes : [];
    const edges = Array.isArray(json?.edges) ? json.edges : [];

    const nameById = new Map();
    for (const n of nodes) {
        nameById.set(n.id, n.name || n.label || n.id);
    }

    const lines = ["sankey-beta", ""];
    for (const edge of edges) {
        const src = nameById.get(edge.source) || edge.source;
        const tgt = nameById.get(edge.target) || edge.target;
        const val = Number(edge.data?.value ?? edge.value ?? 0);
        if (!src || !tgt || !Number.isFinite(val)) continue;
        lines.push(`${escapeCsvField(src)},${escapeCsvField(tgt)},${val}`);
    }

    return lines.join("\n") + "\n";
}

/**
 * Parses Mermaid `sankey-beta` / `sankey` CSV lines into a VisuallyJS
 * Sankey JSON dataset `{ nodes, edges }`.
 */
export function importMermaid(text) {
    const rawLines = String(text ?? "").split(/\r?\n/);
    const warnings = [];
    const nodeMap = new Map();
    const nodes = [];
    const edges = [];

    const ensureNode = (name) => {
        if (!nodeMap.has(name)) {
            const id = `n${nodes.length + 1}`;
            const node = { id, name };
            nodeMap.set(name, node);
            nodes.push(node);
        }
        return nodeMap.get(name);
    };

    let startIdx = 0;
    while (startIdx < rawLines.length && rawLines[startIdx].trim() === "") startIdx++;
    if (rawLines[startIdx]?.trim() === "---") {
        const endFm = rawLines.findIndex((l, idx) => idx > startIdx && l.trim() === "---");
        if (endFm > startIdx) startIdx = endFm + 1;
    }

    for (let i = startIdx; i < rawLines.length; i++) {
        const line = rawLines[i].trim();
        if (!line || line.startsWith("%%") || /^sankey(?:-beta)?$/i.test(line)) {
            continue;
        }
        const parts = parseCsvLine(line);
        if (parts.length < 3) {
            warnings.push(`Line ${i + 1}: expected "Source,Target,Value"`);
            continue;
        }
        const [srcName, tgtName, valRaw] = parts;
        const value = Number(valRaw);
        if (!srcName || !tgtName || !Number.isFinite(value) || value < 0) {
            warnings.push(`Line ${i + 1}: invalid flow entry "${line}"`);
            continue;
        }
        const src = ensureNode(srcName);
        const tgt = ensureNode(tgtName);
        edges.push({
            source: src.id,
            target: tgt.id,
            data: { value }
        });
    }

    return {
        data: { nodes, edges },
        warnings
    };
}
