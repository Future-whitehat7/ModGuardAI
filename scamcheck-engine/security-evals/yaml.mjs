// Minimal YAML-subset parser for the security-evals case files.
//
// Supported subset (documented in security-evals/README.md):
//   - full-line comments (# ...) and blank lines
//   - mappings: `key: value`, nested by 2-space indentation
//   - sequences: `- item` (scalars) and `- key: value` (mapping items)
//   - values: double-quoted strings (JSON-compatible escapes), single-quoted
//     strings ('' escape), bare numbers, true/false/null, `[]` (empty list)
// Anything else throws. This is deliberately small: no anchors, no flow maps,
// no multi-line scalars. Keep case files inside the subset — the runner
// validates every parsed case against the schema in scorer.mjs.

function parseScalar(raw) {
  const s = raw.trim();
  if (s === "[]") return [];
  if (s === "null" || s === "~") return null;
  if (s === "true") return true;
  if (s === "false") return false;
  if (/^-?\d+$/.test(s)) return Number(s);
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) return JSON.parse(s);
  if (s.length >= 2 && s.startsWith("'") && s.endsWith("'")) return s.slice(1, -1).replace(/''/g, "'");
  return s;
}

export function parseYamlSubset(text) {
  const lines = text
    .split("\n")
    .map((raw) => {
      const indent = raw.match(/^ */)[0].length;
      return { indent, content: raw.slice(indent), raw };
    })
    .filter((line) => line.content.trim() !== "" && !line.content.trim().startsWith("#"));

  let pos = 0;

  function parseBlock(indent) {
    const first = lines[pos];
    if (!first) return null;
    if (first.content === "-" || first.content.startsWith("- ")) return parseList(indent);
    return parseMap(indent);
  }

  function parseMap(indent) {
    const obj = {};
    while (pos < lines.length) {
      const line = lines[pos];
      if (line.indent !== indent || line.content === "-" || line.content.startsWith("- ")) break;
      const match = line.content.match(/^([A-Za-z0-9_-]+):(?:\s+(.*))?$/);
      if (!match) throw new Error(`security-evals YAML: cannot parse line: ${line.raw}`);
      const key = match[1];
      const rest = match[2];
      pos += 1;
      if (rest === undefined || rest === "") {
        if (pos < lines.length && lines[pos].indent > indent) {
          obj[key] = parseBlock(lines[pos].indent);
        } else {
          obj[key] = null;
        }
      } else {
        obj[key] = parseScalar(rest);
      }
    }
    return obj;
  }

  function parseList(indent) {
    const items = [];
    while (pos < lines.length) {
      const line = lines[pos];
      if (line.indent !== indent) break;
      if (line.content === "-") {
        pos += 1;
        items.push(pos < lines.length ? parseBlock(lines[pos].indent) : null);
        continue;
      }
      if (!line.content.startsWith("- ")) break;
      const after = line.content.slice(2);
      if (/^[A-Za-z0-9_-]+:/.test(after)) {
        // Mapping item: the first key sits on the dash line; treat it as a
        // virtual line at indent + 2 and parse the map from there.
        lines.splice(pos + 1, 0, { indent: indent + 2, content: after, raw: after });
        pos += 1;
        items.push(parseMap(indent + 2));
      } else {
        items.push(parseScalar(after));
        pos += 1;
      }
    }
    return items;
  }

  if (lines.length === 0) return null;
  return parseBlock(lines[0].indent);
}
