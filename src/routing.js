// Illustrative graph only. Replace with surveyed campus paths before any real-world pilot.
export const DEMO_GRAPH = {
  gate: [
    { to: "junction", distance: 80, stepFree: true, stairs: false, verified: false, landmark: "the central walkway" },
    { to: "admin", distance: 120, stepFree: true, stairs: false, verified: false, landmark: "the administrative block approach" }
  ],
  junction: [
    { to: "gate", distance: 80, stepFree: true, stairs: false, verified: false, landmark: "the main gate path" },
    { to: "library", distance: 110, stepFree: true, stairs: false, verified: false, landmark: "the library approach" },
    { to: "canteen", distance: 95, stepFree: false, stairs: true, verified: false, landmark: "the canteen steps" },
    { to: "auditorium", distance: 150, stepFree: true, stairs: false, verified: false, landmark: "the auditorium approach" }
  ],
  library: [{ to: "junction", distance: 110, stepFree: true, stairs: false, verified: false, landmark: "the central walkway" }],
  admin: [{ to: "gate", distance: 120, stepFree: true, stairs: false, verified: false, landmark: "the main gate approach" }],
  canteen: [{ to: "junction", distance: 95, stepFree: false, stairs: true, verified: false, landmark: "the central walkway" }],
  auditorium: [{ to: "junction", distance: 150, stepFree: true, stairs: false, verified: false, landmark: "the central walkway" }]
};

export function dijkstra(graph, start, goal, options = {}) {
  const distances = Object.fromEntries(Object.keys(graph).map(k => [k, Infinity]));
  const previous = {};
  const visited = new Set();
  distances[start] = 0;
  while (true) {
    let current = null, best = Infinity;
    for (const [node, distance] of Object.entries(distances)) {
      if (!visited.has(node) && distance < best) { current = node; best = distance; }
    }
    if (current === null || current === goal) break;
    visited.add(current);
    for (const edge of graph[current] || []) {
      if (options.stepFree && (!edge.stepFree || edge.stairs)) continue;
      const uncertaintyPenalty = edge.verified ? 0 : 30;
      const barrierPenalty = edge.stairs ? 10000 : 0;
      const cost = edge.distance + uncertaintyPenalty + barrierPenalty;
      const candidate = distances[current] + cost;
      if (candidate < distances[edge.to]) {
        distances[edge.to] = candidate;
        previous[edge.to] = { node: current, edge };
      }
    }
  }
  if (!Number.isFinite(distances[goal])) return null;
  const path = [];
  let node = goal;
  while (node !== start) {
    const item = previous[node];
    if (!item) return null;
    path.unshift({ from: item.node, to: node, edge: item.edge });
    node = item.node;
  }
  return { path, cost: distances[goal], explored: visited.size };
}

export function makeInstructions(route, names) {
  if (!route) return [];
  return route.path.map((segment, i) => {
    const metres = segment.edge.distance;
    const landmark = segment.edge.landmark;
    return `Leg ${i + 1}: continue approximately ${metres} metres towards ${landmark}. Path information is not verified.`;
  });
}
