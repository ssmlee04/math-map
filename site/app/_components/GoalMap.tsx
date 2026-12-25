import Link from "next/link";
import { MapFrame } from "@/app/_components/MapFrame";
import { layoutMap, MAP, type MapItem, type Point } from "@/lib/layout";
import { KIND_LABEL } from "@/lib/types";

/** Straight where it can be, and an S-bend between two heights otherwise. */
function path([start, ...rest]: Point[]): string {
  let from = start;
  let d = `M${start.x} ${start.y}`;
  for (const to of rest) {
    const mid = (from.y + to.y) / 2;
    d += from.x === to.x ? `V${to.y}` : `C${from.x} ${mid} ${to.x} ${mid} ${to.x} ${to.y}`;
    from = to;
  }
  return d;
}

/**
 * The pages of a goal as a picture, each above those it depends on. Rendered on the server; the
 * marks of known and ready pages are added by `MapFrame`.
 */
export function GoalMap({ title, items }: { title: string; items: MapItem[] }) {
  const { width, height, nodes, edges } = layoutMap(items);

  return (
    <MapFrame items={items}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        aria-labelledby="map-title"
        aria-describedby="map-description"
      >
        <title id="map-title">{`Map of what ${title} depends on`}</title>
        <desc id="map-description">
          Each box is a page, above the pages it depends on. The reading list below gives the same pages in order.
        </desc>
        <g aria-hidden="true">
          {edges.map((edge) => (
            <path key={`${edge.from} ${edge.to}`} d={path(edge.points)} data-from={edge.from} data-to={edge.to} />
          ))}
        </g>
        {nodes.map(({ name, slug, title, kind, lines, x, y, w, h }) => (
          <Link key={name} href={`/p/${slug}`} aria-label={`${title}, ${KIND_LABEL[kind]}`} data-page={name}>
            <rect x={x} y={y} width={w} height={h} rx={6} />
            <text>
              {lines.map((line, i) => (
                // The first baseline puts the block of lines in the middle of the box.
                <tspan key={i} x={x + w / 2} y={y + (h - lines.length * MAP.line) / 2 + 13 + i * MAP.line}>
                  {line}
                </tspan>
              ))}
            </text>
            <text className="check" x={x + w - 8} y={y + 13} aria-hidden="true">
              ✓
            </text>
          </Link>
        ))}
      </svg>
    </MapFrame>
  );
}
