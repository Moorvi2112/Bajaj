const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const USER_ID = process.env.USER_ID || 'moorvigarg_21122005';
const EMAIL_ID = process.env.EMAIL_ID || 'moorvi.garg@college.edu';
const COLLEGE_ROLL = process.env.COLLEGE_ROLL || '2310990659';

function parseInputList(list) {
  const invalid = [];
  const duplicateSet = new Set();
  const duplicateEdges = [];
  const edges = [];

  const seenEdges = new Set();

  for (let raw of list || []) {
    const s = String(raw).trim();
    if (!/^[A-Z]->[A-Z]$/.test(s)) {
      if (s === '') { invalid.push(String(raw)); continue; }
      // check self-loop explicitly
      if (/^[A-Z]->[A-Z]$/.test(s) && s.split('->')[0] === s.split('->')[1]) {
        invalid.push(s);
        continue;
      }
      invalid.push(s);
      continue;
    }
    const [p, c] = s.split('->');
    if (p === c) { invalid.push(s); continue; }

    if (seenEdges.has(s)) {
      if (!duplicateSet.has(s)) { duplicateEdges.push(s); duplicateSet.add(s); }
      continue;
    }
    seenEdges.add(s);
    edges.push([p, c, s]);
  }
  return { edges, invalid_entries: invalid, duplicate_edges: duplicateEdges };
}

function buildHierarchies(edges) {
  const adj = {};
  const parentOf = {}; // child -> parent
  const nodes = new Set();

  for (const [p, c] of edges) {
    nodes.add(p); nodes.add(c);
    if (parentOf[c] && parentOf[c] !== p) {
      // multi-parent: silently discard this edge
      continue;
    }
    parentOf[c] = parentOf[c] || p;
    if (!adj[p]) adj[p] = new Set();
    adj[p].add(c);
  }

  // build undirected graph to get connected components
  const undirected = {};
  for (const n of nodes) undirected[n] = new Set();
  for (const p of Object.keys(adj)) {
    for (const c of adj[p]) {
      undirected[p].add(c);
      undirected[c].add(p);
    }
  }

  const visited = new Set();
  const components = [];

  for (const n of nodes) {
    if (visited.has(n)) continue;
    const stack = [n];
    const comp = new Set();
    visited.add(n);
    while (stack.length) {
      const cur = stack.pop();
      comp.add(cur);
      for (const nb of (undirected[cur] || [])) {
        if (!visited.has(nb)) { visited.add(nb); stack.push(nb); }
      }
    }
    components.push(Array.from(comp).sort());
  }

  const hierarchies = [];

  function detectCycleForComponent(nodesList) {
    const white = new Set(nodesList);
    const gray = new Set();
    const black = new Set();

    let hasCycle = false;

    function dfs(u) {
      if (hasCycle) return;
      white.delete(u); gray.add(u);
      for (const v of (adj[u] ? Array.from(adj[u]) : [])) {
        if (gray.has(v)) { hasCycle = true; return; }
        if (white.has(v)) dfs(v);
      }
      gray.delete(u); black.add(u);
    }

    for (const u of nodesList) if (white.has(u) && !hasCycle) dfs(u);
    return hasCycle;
  }

  function buildTree(root) {
    const obj = {};
    function build(u, out) {
      out[u] = {};
      const children = adj[u] ? Array.from(adj[u]).sort() : [];
      for (const v of children) build(v, out[u]);
    }
    build(root, obj);
    return obj;
  }

  function computeDepth(root) {
    function dfs(u) {
      const children = adj[u] ? Array.from(adj[u]) : [];
      if (children.length === 0) return 1;
      let best = 0;
      for (const v of children) best = Math.max(best, dfs(v));
      return 1 + best;
    }
    return dfs(root);
  }

  for (const comp of components) {
    // find roots: nodes that never appear as child in any valid edge
    const compSet = new Set(comp);
    const roots = comp.filter(n => !(Object.keys(parentOf).includes(n)));

    if (roots.length === 0) {
      const root = comp.slice().sort()[0];
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    const root = roots.slice().sort()[0];

    const hasCycle = detectCycleForComponent(comp);
    if (hasCycle) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    const tree = buildTree(root);
    const depth = computeDepth(root);
    hierarchies.push({ root, tree, depth });
  }

  hierarchies.sort((a,b) => a.root.localeCompare(b.root));
  return hierarchies;
}

app.post('/bfhl', (req, res) => {
  try {
    const list = req.body && req.body.data ? req.body.data : [];
    if (!Array.isArray(list)) return res.status(400).json({ error: 'data must be an array' });

    const { edges, invalid_entries, duplicate_edges } = parseInputList(list);
    const hierarchies = buildHierarchies(edges.map(e => [e[0], e[1]]));

    const total_cycles = hierarchies.filter(h => h.has_cycle).length;
    const total_trees = hierarchies.filter(h => !h.has_cycle).length;

    let largest_root = null;
    let largest_depth = -1;
    for (const h of hierarchies) {
      if (h.has_cycle) continue;
      if (h.depth > largest_depth || (h.depth === largest_depth && (largest_root === null || h.root < largest_root))) {
        largest_depth = h.depth; largest_root = h.root;
      }
    }
    if (largest_root === null) largest_root = '';

    const summary = { total_trees, total_cycles, largest_tree_root: largest_root };

    res.json({
      user_id: USER_ID,
      email_id: EMAIL_ID,
      college_roll_number: COLLEGE_ROLL,
      hierarchies,
      invalid_entries,
      duplicate_edges,
      summary,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
