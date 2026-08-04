export const ROI_GEOMETRY_VERSION = "2026-04-17";

export type RoiDrawingTool = "polygon" | "freehand" | "circle";

export type RoiGeometryPoint = {
  x: number;
  y: number;
};

export type RoiBoundingBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type RoiSelection = {
  version: string;
  tool: RoiDrawingTool;
  points: RoiGeometryPoint[];
  bounding_box: RoiBoundingBox;
  area_ratio: number;
  confirmed: boolean;
  image_width: number;
  image_height: number;
  source?: "manual" | "automatic";
  area_px?: number;
  analysis_width?: number;
  analysis_height?: number;
  analysis_bounding_box?: RoiBoundingBox;
  storage_path?: string | null;
};

export type RoiSelectionSummary = Partial<RoiSelection> & {
  selection_count?: number;
  tools?: string[];
};

export type RoiSelectionPayload = Pick<
  RoiSelection,
  | "version"
  | "tool"
  | "points"
  | "bounding_box"
  | "area_ratio"
  | "confirmed"
  | "image_width"
  | "image_height"
>;

export function clampNormalized(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function clampPoint(point: RoiGeometryPoint): RoiGeometryPoint {
  return {
    x: clampNormalized(point.x),
    y: clampNormalized(point.y),
  };
}

export function distanceBetweenPoints(
  left: RoiGeometryPoint,
  right: RoiGeometryPoint,
) {
  return Math.hypot(left.x - right.x, left.y - right.y);
}

export function approximateEllipseAsPolygon(
  start: RoiGeometryPoint,
  end: RoiGeometryPoint,
  segments = 48,
) {
  const centerX = (start.x + end.x) / 2;
  const centerY = (start.y + end.y) / 2;
  const radiusX = Math.abs(end.x - start.x) / 2;
  const radiusY = Math.abs(end.y - start.y) / 2;

  if (radiusX <= 0 || radiusY <= 0) return [];

  return Array.from({ length: segments }, (_, index) => {
    const angle = (index / segments) * Math.PI * 2;
    return clampPoint({
      x: centerX + radiusX * Math.cos(angle),
      y: centerY + radiusY * Math.sin(angle),
    });
  });
}

export function computeRoiBoundingBox(points: RoiGeometryPoint[]) {
  if (!points.length) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    x: clampNormalized(minX),
    y: clampNormalized(minY),
    width: clampNormalized(maxX - minX),
    height: clampNormalized(maxY - minY),
  };
}

export function computePolygonArea(points: RoiGeometryPoint[]) {
  if (points.length < 3) return 0;

  let area = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];
    area += current.x * next.y - next.x * current.y;
  }

  return Math.abs(area) / 2;
}

export function buildRoiSelection(
  tool: RoiDrawingTool,
  points: RoiGeometryPoint[],
  imageWidth: number,
  imageHeight: number,
): RoiSelection {
  const normalizedPoints = points.map(clampPoint);
  return {
    version: ROI_GEOMETRY_VERSION,
    tool,
    points: normalizedPoints,
    bounding_box: computeRoiBoundingBox(normalizedPoints),
    area_ratio: computePolygonArea(normalizedPoints),
    confirmed: true,
    image_width: imageWidth,
    image_height: imageHeight,
    source: "manual",
  };
}

export function isRoiSelection(
  value: unknown,
): value is RoiSelection {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<RoiSelection>;
  return (
    typeof candidate.version === "string" &&
    (candidate.tool === "polygon" ||
      candidate.tool === "freehand" ||
      candidate.tool === "circle") &&
    Array.isArray(candidate.points) &&
    typeof candidate.image_width === "number" &&
    typeof candidate.image_height === "number"
  );
}

export function toRoiSelectionPayload(
  selection: RoiSelection,
): RoiSelectionPayload {
  return {
    version: selection.version,
    tool: selection.tool,
    points: selection.points.map(clampPoint),
    bounding_box: {
      x: clampNormalized(selection.bounding_box.x),
      y: clampNormalized(selection.bounding_box.y),
      width: clampNormalized(selection.bounding_box.width),
      height: clampNormalized(selection.bounding_box.height),
    },
    area_ratio: clampNormalized(selection.area_ratio),
    confirmed: selection.confirmed,
    image_width: selection.image_width,
    image_height: selection.image_height,
  };
}

export function toRoiSelectionPayloads(
  selections: RoiSelection[],
) {
  return selections.map(toRoiSelectionPayload);
}

export function roiToolLabel(tool: RoiDrawingTool) {
  if (tool === "polygon") return "Poligono";
  if (tool === "freehand") return "Desenho livre";
  return "Circulo";
}
