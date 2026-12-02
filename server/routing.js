// Kept as a separate module for the next milestone: replace demo graph with PostGIS-backed surveyed data.
export function dijkstra(graph, start, goal, options = {}) {
  const dist = Object.fromEntries(Object.keys(graph).map(k => [k, Infinity]));
  const prev = {}; const seen = new Set(); dist[start] = 0;
  while (true) {
    let u = null, min = Infinity;
    for (const [k,v] of Object.entries(dist)) if (!seen.has(k) && v < min) { u=k; min=v; }
    if (!u || u === goal) break;
    seen.add(u);
    for (const e of graph[u] || []) {
      if (options.stepFree && (!e.stepFree || e.stairs)) continue;
      const v = dist[u] + e.distance + (e.verified ? 0 : 30);
      if (v < dist[e.to]) { dist[e.to]=v; prev[e.to]={node:u,edge:e}; }
    }
  }
  if (!Number.isFinite(dist[goal])) return null;
  const path=[]; let n=goal;
  while(n!==start){const p=prev[n];if(!p)return null;path.unshift({from:p.node,to:n,edge:p.edge});n=p.node;}
  return {path,cost:dist[goal],explored:seen.size};
}
