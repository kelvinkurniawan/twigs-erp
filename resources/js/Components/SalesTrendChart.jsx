import { formatRupiah } from '@/lib/format';
import { useRef, useState } from 'react';

const WIDTH = 700;
const HEIGHT = 200;
const PAD_TOP = 16;
const PAD_BOTTOM = 24;

export default function SalesTrendChart({ data }) {
    const svgRef = useRef(null);
    const [hoverIndex, setHoverIndex] = useState(null);

    const maxValue = Math.max(...data.map((d) => d.total), 1);
    const stepX = WIDTH / (data.length - 1);
    const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

    const points = data.map((d, i) => ({
        x: i * stepX,
        y: PAD_TOP + plotHeight - (d.total / maxValue) * plotHeight,
        ...d,
    }));

    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    const handleMove = (e) => {
        const rect = svgRef.current.getBoundingClientRect();
        const relX = ((e.clientX - rect.left) / rect.width) * WIDTH;
        const index = Math.min(data.length - 1, Math.max(0, Math.round(relX / stepX)));
        setHoverIndex(index);
    };

    const hovered = hoverIndex !== null ? points[hoverIndex] : null;

    return (
        <div className="relative text-link">
            <svg
                ref={svgRef}
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                preserveAspectRatio="none"
                className="h-48 w-full"
                onMouseMove={handleMove}
                onMouseLeave={() => setHoverIndex(null)}
            >
                <line
                    x1={0}
                    y1={PAD_TOP + plotHeight}
                    x2={WIDTH}
                    y2={PAD_TOP + plotHeight}
                    stroke="currentColor"
                    className="text-hairline"
                    strokeWidth={1}
                />

                <path d={path} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />

                {hovered && (
                    <>
                        <line
                            x1={hovered.x}
                            y1={PAD_TOP}
                            x2={hovered.x}
                            y2={PAD_TOP + plotHeight}
                            stroke="currentColor"
                            className="text-hairline"
                            strokeWidth={1}
                        />
                        <circle cx={hovered.x} cy={hovered.y} r={4} fill="currentColor" />
                    </>
                )}
            </svg>

            {hovered && (
                <div
                    className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-[12px] text-white shadow-card"
                    style={{ left: `${(hovered.x / WIDTH) * 100}%` }}
                >
                    <p className="whitespace-nowrap font-medium">{formatRupiah(hovered.total)}</p>
                    <p className="whitespace-nowrap text-white/70">{hovered.date}</p>
                </div>
            )}

            <div className="mt-1 flex justify-between text-[11px] text-mute">
                <span>{data[0]?.date}</span>
                <span>{data[data.length - 1]?.date}</span>
            </div>
        </div>
    );
}
