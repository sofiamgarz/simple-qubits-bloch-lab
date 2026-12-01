import React, { useMemo, useState } from "react";
import { BlochSphere } from "./components/BlochSphere";
import { formatComplex } from "./quantum/complex";
import type { GateName, GateOp } from "./quantum/gates";
import { CIRCUIT_PRESETS } from "./quantum/presets";
import { sampleMeasurements, simulateCircuit } from "./quantum/simulator";

const SINGLE_GATES: GateName[] = ["H", "X", "Y", "Z", "S", "T", "Rx", "Ry", "Rz"];
const TWO_QUBIT_GATES: GateName[] = ["CNOT", "CZ", "SWAP"];

export const App: React.FC = () => {
  const [numQubits, setNumQubits] = useState(2);
  const [ops, setOps] = useState<GateOp[]>(CIRCUIT_PRESETS[1].ops);
  const [targetQ, setTargetQ] = useState(0);
  const [controlQ, setControlQ] = useState(1);
  const [thetaDeg, setThetaDeg] = useState(90);
  const [shots, setShots] = useState<Record<string, number> | null>(null);

  const snapshot = useMemo(() => simulateCircuit(numQubits, ops), [numQubits, ops]);

  const appendGate = (gate: GateName) => {
    const id = `${gate}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const isTwo = TWO_QUBIT_GATES.includes(gate);
    const op: GateOp = {
      id,
      gate,
      target: Math.min(targetQ, numQubits - 1),
      ...(isTwo ? { control: controlQ === targetQ ? (targetQ + 1) % numQubits : controlQ } : {}),
      ...(gate.startsWith("R") ? { theta: (thetaDeg * Math.PI) / 180 } : {}),
    };
    setOps((prev) => [...prev, op]);
    setShots(null);
  };

  const loadPreset = (presetId: string) => {
    const p = CIRCUIT_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setNumQubits(p.numQubits);
    setOps(p.ops);
    setTargetQ(0);
    setControlQ(Math.min(1, p.numQubits - 1));
    setShots(null);
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Simple Qubits · Quantum Circuit &amp; Bloch Lab</h1>
          <p className="subtitle">
            Exact statevector simulation, partial-trace Bloch spheres, entanglement entropy &amp; Born-rule sampling
          </p>
        </div>
        <div className="presets">
          {CIRCUIT_PRESETS.map((p) => (
            <button key={p.id} className="btn" onClick={() => loadPreset(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      </header>

      <section className="card toolbar">
        <div className="row">
          <label>
            Qubits:
            <select
              value={numQubits}
              onChange={(e) => {
                setNumQubits(Number(e.target.value));
                setOps([]);
                setTargetQ(0);
                setControlQ(1);
                setShots(null);
              }}
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Target:
            <select value={targetQ} onChange={(e) => setTargetQ(Number(e.target.value))}>
              {Array.from({ length: numQubits }, (_, i) => (
                <option key={i} value={i}>q{i}</option>
              ))}
            </select>
          </label>
          {numQubits > 1 && (
            <label>
              Control:
              <select value={controlQ} onChange={(e) => setControlQ(Number(e.target.value))}>
                {Array.from({ length: numQubits }, (_, i) => (
                  <option key={i} value={i}>q{i}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            θ = {thetaDeg}°
            <input type="range" min={-180} max={180} step={15} value={thetaDeg} onChange={(e) => setThetaDeg(Number(e.target.value))} />
          </label>
          <button className="btn danger" onClick={() => { setOps([]); setShots(null); }}>Clear</button>
        </div>

        <div className="gate-palette">
          {SINGLE_GATES.map((g) => (
            <button key={g} className="btn gate" onClick={() => appendGate(g)}>{g}</button>
          ))}
          {numQubits > 1 && TWO_QUBIT_GATES.map((g) => (
            <button key={g} className="btn gate two" onClick={() => appendGate(g)}>{g}</button>
          ))}
        </div>

        <div className="circuit-strip">
          {ops.length === 0 ? <span className="muted">Empty circuit (state |{"0".repeat(numQubits)}⟩)</span> : null}
          {ops.map((op, idx) => (
            <button
              key={op.id}
              className="chip"
              title="Click to remove"
              onClick={() => setOps((prev) => prev.filter((_, i) => i !== idx))}
            >
              {op.gate}
              {op.control !== undefined ? `(q${op.control}→q${op.target})` : `(q${op.target})`}
              {op.theta !== undefined ? ` [${Math.round((op.theta * 180) / Math.PI)}°]` : ""}
            </button>
          ))}
        </div>
      </section>

      <section className="bloch-grid">
        {snapshot.blochStates.map((bs) => (
          <BlochSphere key={bs.qubit} state={bs} />
        ))}
      </section>

      <section className="card">
        <div className="row between">
          <h3>Statevector &amp; Measurement Probabilities</h3>
          <button
            className="btn primary"
            onClick={() => setShots(sampleMeasurements(snapshot.probabilities, 1024, Date.now()))}
          >
            Sample 1,024 Shots
          </button>
        </div>
        <div className="prob-list">
          {snapshot.probabilities.map((p, idx) => {
            if (p < 1e-4) return null;
            const ket = idx.toString(2).padStart(numQubits, "0");
            const count = shots?.[ket];
            return (
              <div key={ket} className="prob-row">
                <code>|{ket}⟩</code>
                <span className="amp">{formatComplex(snapshot.amplitudes[idx])}</span>
                <div className="bar-bg">
                  <div className="bar-fill" style={{ width: `${(p * 100).toFixed(1)}%` }} />
                </div>
                <span className="pct">{(p * 100).toFixed(1)}%{count !== undefined ? ` (${count})` : ""}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
