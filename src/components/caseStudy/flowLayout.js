// Where the system diagram's parts stand, in percent of the drawing, for wide and
// narrow screens. In Arabic the drawing is mirrored, so it reads from the right.
export const FLOW_LAYOUTS = {
  wide: {
    width: 1000,
    height: 470,
    nodes: { app: [10, 42], server: [43, 42], openai: [87, 14], chroma: [87, 45], supabase: [87, 80] },
    direct: [48, 96],
  },
  tall: {
    width: 360,
    height: 560,
    nodes: { app: [50, 8], server: [50, 39], openai: [80, 64], chroma: [21, 64], supabase: [50, 91] },
    // No room between the parts here: the app's own link runs down the edge instead.
    edge: -3,
  },
};

const LINKS = [
  ["app", "server"],
  ["server", "openai"],
  ["server", "chroma"],
  ["server", "supabase"],
];

/** The layout in drawing units: node centres, the links between them, and the app's own link to the database. */
export function flowLayout(shape, isRtl = false) {
  const { width, height, nodes, direct, edge } = FLOW_LAYOUTS[shape];
  const place = ([x, y]) => ({ x: ((isRtl ? 100 - x : x) / 100) * width, y: (y / 100) * height });
  const points = Object.fromEntries(Object.entries(nodes).map(([id, at]) => [id, place(at)]));
  const { app, supabase } = points;
  return {
    width,
    height,
    points,
    links: LINKS.map(([from, to]) => ({ id: `${from}-${to}`, d: `M${points[from].x} ${points[from].y}L${points[to].x} ${points[to].y}` })),
    direct: direct ? curve(app, place(direct), supabase) : aroundEdge(app, supabase, place([edge, 0]).x),
  };
}

const curve = (from, bend, to) => `M${from.x} ${from.y}Q${bend.x} ${bend.y} ${to.x} ${to.y}`;

const CORNER = 16;

/** Out to the edge, down along it, and back in, with rounded corners. */
function aroundEdge(from, to, x) {
  const inward = x < from.x ? CORNER : -CORNER;
  return `M${from.x} ${from.y}H${x + inward}Q${x} ${from.y} ${x} ${from.y + CORNER}V${to.y - CORNER}Q${x} ${to.y} ${x + inward} ${to.y}H${to.x}`;
}
