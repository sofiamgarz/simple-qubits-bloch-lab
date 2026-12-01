import React, { useState } from "react";
import type { QubitBlochState } from "../quantum/simulator";

interface Props {
  state: QubitBlochState;
}

export const BlochSphere: React.FC<Props> = ({ state }) => {
  const [azim, setAzim] = useState(0.65);
  const [elev, setElev] = useState(0.38);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);

  const cx = 130;
  const cy = 130;
  const R = 92;

  const project = (x: number, y: number, z: number): [number, number] => {
    // Rotate around Z (azimuth) then tilt around X (elevation)
    const x1 = x * Math.cos(azim) - y * Math.sin(azim);
    const y1 = x * Math.sin(azim) + y * Math.cos(azim);
    const z2 = z * Math.cos(elev) - y1 * Math.sin(elev);
    return [cx + x1 * R, cy - z2 * R];
  };

  const makeCircle = (fn: (t: number) => [number, number, number]) => {
    const pts: string[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI * 2;
      const [px, py] = project(...fn(t));
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const eq = makeCircle((t) => [Math.cos(t), Math.sin(t), 0]);
  const merXZ = makeCircle((t) => [Math.cos(t), 0, Math.sin(t)]);
  const merYZ = makeCircle((t) => [0, Math.cos(t), Math.sin(t)]);
  const [vx, vy] = project(state.x, state.y, state.z);

  const axes: Array<{ label: string; pos: [number, number, number] }> = [
    { label: "|0⟩", pos: [0, 0, 1.15] },
    { label: "|1⟩", pos: [0, 0, -1.15] },
    { label: "|+⟩", pos: [1.18, 0, 0] },
    { label: "|+i⟩", pos: [0, 1.18, 0] },
  ];

  return (
    <div className="bloch-card">
      <div className="bloch-header">
        <strong>Qubit q{state.qubit}</strong>
        <span className={state.purity < 0.99 ? "badge entangled" : "badge pure"}>
          {state.purity < 0.99 ? `Entangled · S=${state.entanglementEntropy.toFixed(2)}b` : "Pure"}
        </span>
      </div>
      <svg
        viewBox="0 0 260 260"
        className="bloch-svg"
        onMouseDown={(e) => setDrag({ x: e.clientX, y: e.clientY })}
        onMouseUp={() => setDrag(null)}
        onMouseLeave={() => setDrag(null)}
        onMouseMove={(e) => {
          if (!drag) return;
          setAzim((a) => a + (e.clientX - drag.x) * 0.012);
          setElev((el) => Math.max(-1.3, Math.min(1.3, el + (e.clientY - drag.y) * 0.012)));
          setDrag({ x: e.clientX, y: e.clientY });
        }}
      >
        <circle cx={cx} cy={cy} r={R} fill="rgba(56,189,248,0.06)" stroke="#334155" strokeWidth={1.5} />
        <polyline points={eq} fill="none" stroke="#334155" strokeDasharray="3 3" />
        <polyline points={merXZ} fill="none" stroke="#1e293b" />
        <polyline points={merYZ} fill="none" stroke="#1e293b" />
        <line x1={cx} y1={cy} x2={vx} y2={vy} stroke="#38bdf8" strokeWidth={3} strokeLinecap="round" />
        <circle cx={vx} cy={vy} r={5} fill="#38bdf8" />
        {axes.map(({ label, pos }) => {
          const [ax, ay] = project(...pos);
          return (
            <text key={label} x={ax} y={ay + 4} textAnchor="middle" fontSize="11" fill="#94a3b8">
              {label}
            </text>
          );
        })}
      </svg>
      <div className="bloch-metrics">
        <span>({state.x.toFixed(2)}, {state.y.toFixed(2)}, {state.z.toFixed(2)})</span>
        <span>|r|={state.radius.toFixed(2)} · Tr(ρ²)={state.purity.toFixed(2)}</span>
      </div>
    </div>
  );
};
