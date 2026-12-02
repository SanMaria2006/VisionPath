import express from "express";
import cors from "cors";
import { dijkstra } from "./routing.js";

const app = express();
app.use(cors());
app.use(express.json());

const graph = {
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

function dijkstraRoute(start, goal, stepFree = true) {
  const distances = Object.fromEntries(Object.keys(graph).map(k => [k, Infinity]));
  const previous = {};
  const visited = new Set();
  distances[start] = 0;
  while (true) {
    let current = null, best = Infinity;
    for (const [node, d] of Object.entries(distances)) if (!visited.has(node) && d < best) { current=node; best=d; }
    if (!current || current === goal) break;
    visited.add(current);
    for (const edge of graph[current] || []) {
      if (stepFree && (!edge.stepFree || edge.stairs)) continue;
      const candidate = distances[current] + edge.distance + (edge.verified ? 0 : 30);
      if (candidate < distances[edge.to]) { distances[edge.to]=candidate; previous[edge.to]={node:current,edge}; }
    }
  }
  if (!Number.isFinite(distances[goal])) return null;
  const path=[]; let node=goal;
  while(node!==start){const p=previous[node];if(!p)return null;path.unshift({from:p.node,to:node,edge:p.edge});node=p.node;}
  return {path,cost:distances[goal],explored:visited.size,source:"demo-graph"};
}

app.get("/api/health", (_,res)=>res.json({ok:true,service:"VisionPath demo routing API"}));
app.get("/api/places", (_,res)=>res.json([
  {id:"gate",name:"Main Gate"},{id:"library",name:"Library"},{id:"admin",name:"Administrative Block"},
  {id:"canteen",name:"Canteen"},{id:"auditorium",name:"Auditorium"}
]));
app.post("/api/route",(req,res)=>{
  const {origin,destination,stepFree=true}=req.body||{};
  if(!origin||!destination||!graph[origin]||!graph[destination]) return res.status(400).json({error:"Unknown origin or destination"});
  if(origin===destination) return res.json({path:[],cost:0,explored:0,source:"demo-graph"});
  const route=dijkstraRoute(origin,destination,stepFree);
  if(!route) return res.status(404).json({error:"No route in demo graph"});
  res.json(route);
});
app.listen(4000,()=>console.log("VisionPath API running at http://localhost:4000"));
