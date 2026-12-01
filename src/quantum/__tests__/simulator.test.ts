import { describe, expect, it } from "vitest";
import { abs2, add, conj, mul } from "../complex";
import { singleQubitMatrix, type GateName } from "../gates";
import { CIRCUIT_PRESETS } from "../presets";
import { sampleMeasurements, simulateCircuit } from "../simulator";

describe("Quantum Statevector & Bloch Engine", () => {
  it("all single-qubit gates are strictly unitary (U^dagger U = I)", () => {
    const gates: GateName[] = ["I", "X", "Y", "Z", "H", "S", "T", "Rx", "Ry", "Rz"];
    for (const g of gates) {
      const u = singleQubitMatrix(g, 1.23);
      for (let r = 0; r < 2; r++) {
        for (let col = 0; col < 2; col++) {
          const entry = add(mul(conj(u[0][r]), u[0][col]), mul(conj(u[1][r]), u[1][col]));
          const expectedRe = r === col ? 1 : 0;
          expect(entry.re).toBeCloseTo(expectedRe, 10);
          expect(entry.im).toBeCloseTo(0, 10);
        }
      }
    }
  });

  it("maps basis states |0>, |1>, |+>, |+i> to exact Bloch coordinates", () => {
    const s0 = simulateCircuit(1, []).blochStates[0];
    expect([s0.x, s0.y, s0.z]).toEqual([0, 0, 1]);

    const s1 = simulateCircuit(1, [{ id: "1", gate: "X", target: 0 }]).blochStates[0];
    expect(s1.z).toBeCloseTo(-1, 10);

    const sPlus = simulateCircuit(1, [{ id: "2", gate: "H", target: 0 }]).blochStates[0];
    expect(sPlus.x).toBeCloseTo(1, 10);
    expect(sPlus.z).toBeCloseTo(0, 10);

    const sPlusI = simulateCircuit(1, [
      { id: "3", gate: "H", target: 0 },
      { id: "4", gate: "S", target: 0 },
    ]).blochStates[0];
    expect(sPlusI.y).toBeCloseTo(1, 10);
    expect(sPlusI.purity).toBeCloseTo(1, 10);
  });

  it("detects maximal entanglement in Bell state (radius=0, purity=0.5, S=1 bit)", () => {
    const bell = CIRCUIT_PRESETS.find((p) => p.id === "bell")!;
    const snap = simulateCircuit(bell.numQubits, bell.ops);
    const norm = snap.amplitudes.reduce((acc, z) => acc + abs2(z), 0);
    expect(norm).toBeCloseTo(1, 12);

    expect(snap.probabilities[0]).toBeCloseTo(0.5, 10); // |00>
    expect(snap.probabilities[3]).toBeCloseTo(0.5, 10); // |11>

    for (const b of snap.blochStates) {
      expect(b.radius).toBeCloseTo(0, 10);
      expect(b.purity).toBeCloseTo(0.5, 10);
      expect(b.entanglementEntropy).toBeCloseTo(1.0, 10);
    }
  });

  it("samples Born-rule measurements matching analytical probabilities", () => {
    const bell = CIRCUIT_PRESETS.find((p) => p.id === "bell")!;
    const snap = simulateCircuit(bell.numQubits, bell.ops);
    const counts = sampleMeasurements(snap.probabilities, 4000, 7);
    expect(counts["01"] ?? 0).toBe(0);
    expect(counts["10"] ?? 0).toBe(0);
    expect(Math.abs((counts["00"] ?? 0) / 4000 - 0.5)).toBeLessThan(0.03);
  });
});
