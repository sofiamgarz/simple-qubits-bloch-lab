import { abs2, add, C0, C1, conj, mul, type Complex } from "./complex";
import { singleQubitMatrix, type GateOp } from "./gates";

export interface QubitBlochState {
  qubit: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  purity: number;
  entanglementEntropy: number; // Von Neumann entropy S(rho_k) in bits
}

export interface SimulationSnapshot {
  numQubits: number;
  amplitudes: Complex[];
  probabilities: number[];
  blochStates: QubitBlochState[];
}

export function zeroState(numQubits: number): Complex[] {
  const dim = 1 << numQubits;
  const state: Complex[] = Array.from({ length: dim }, () => C0);
  state[0] = C1;
  return state;
}

export function applyGate(state: Complex[], numQubits: number, op: GateOp): Complex[] {
  const dim = 1 << numQubits;
  const next = state.slice();
  const targetBit = 1 << (numQubits - 1 - op.target);

  if (op.gate === "CNOT" || op.gate === "CZ") {
    const ctrl = op.control ?? (op.target === 0 ? 1 : 0);
    if (ctrl === op.target || ctrl < 0 || ctrl >= numQubits) return next;
    const ctrlBit = 1 << (numQubits - 1 - ctrl);

    for (let i = 0; i < dim; i++) {
      if ((i & ctrlBit) === 0) continue;
      if (op.gate === "CNOT") {
        if ((i & targetBit) === 0) {
          const j = i | targetBit;
          const tmp = next[i];
          next[i] = next[j];
          next[j] = tmp;
        }
      } else if ((i & targetBit) !== 0) {
        next[i] = { re: -next[i].re, im: -next[i].im };
      }
    }
    return next;
  }

  if (op.gate === "SWAP") {
    const other = op.control ?? (op.target === 0 ? 1 : 0);
    if (other === op.target || other < 0 || other >= numQubits) return next;
    const bitA = 1 << (numQubits - 1 - op.target);
    const bitB = 1 << (numQubits - 1 - other);
    for (let i = 0; i < dim; i++) {
      const aSet = (i & bitA) !== 0;
      const bSet = (i & bitB) !== 0;
      if (!aSet && bSet) {
        const j = (i | bitA) & ~bitB;
        const tmp = next[i];
        next[i] = next[j];
        next[j] = tmp;
      }
    }
    return next;
  }

  const u = singleQubitMatrix(op.gate, op.theta);
  for (let i = 0; i < dim; i++) {
    if ((i & targetBit) !== 0) continue;
    const j = i | targetBit;
    const a0 = state[i];
    const a1 = state[j];
    next[i] = add(mul(u[0][0], a0), mul(u[0][1], a1));
    next[j] = add(mul(u[1][0], a0), mul(u[1][1], a1));
  }
  return next;
}

/** Compute partial trace reduced density matrix rho_k and Bloch vector for qubit k. */
export function qubitBlochState(state: Complex[], numQubits: number, qubit: number): QubitBlochState {
  const dim = 1 << numQubits;
  const bit = 1 << (numQubits - 1 - qubit);

  let rho00 = 0;
  let rho11 = 0;
  let rho01: Complex = C0;

  for (let i = 0; i < dim; i++) {
    if ((i & bit) !== 0) continue;
    const j = i | bit;
    rho00 += abs2(state[i]);
    rho11 += abs2(state[j]);
    rho01 = add(rho01, mul(state[i], conj(state[j])));
  }

  const x = 2 * rho01.re || 0;
  const y = -2 * rho01.im || 0;
  const z = rho00 - rho11 || 0;
  const radius = Math.min(1, Math.hypot(x, y, z));
  const purity = 0.5 * (1 + radius * radius);

  const lam1 = Math.max(0, 0.5 * (1 + radius));
  const lam2 = Math.max(0, 0.5 * (1 - radius));
  const h = (p: number) => (p > 1e-12 ? -p * Math.log2(p) : 0);
  const entanglementEntropy = h(lam1) + h(lam2);

  return { qubit, x, y, z, radius, purity, entanglementEntropy };
}

export function simulateCircuit(
  numQubits: number,
  ops: GateOp[],
  maxSteps?: number,
): SimulationSnapshot {
  let state = zeroState(numQubits);
  const limit = maxSteps === undefined ? ops.length : Math.min(maxSteps, ops.length);
  for (let s = 0; s < limit; s++) {
    state = applyGate(state, numQubits, ops[s]);
  }
  const probabilities = state.map(abs2);
  const blochStates = Array.from({ length: numQubits }, (_, q) =>
    qubitBlochState(state, numQubits, q),
  );
  return { numQubits, amplitudes: state, probabilities, blochStates };
}

export function sampleMeasurements(
  probabilities: number[],
  shots: number,
  seed = 42,
): Record<string, number> {
  const numQubits = Math.round(Math.log2(probabilities.length));
  // Deterministic Mulberry32 PRNG
  let a = seed >>> 0;
  const rand = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const counts: Record<string, number> = {};
  for (let s = 0; s < shots; s++) {
    const r = rand();
    let acc = 0;
    let chosen = probabilities.length - 1;
    for (let i = 0; i < probabilities.length; i++) {
      acc += probabilities[i];
      if (r <= acc) {
        chosen = i;
        break;
      }
    }
    const label = chosen.toString(2).padStart(numQubits, "0");
    counts[label] = (counts[label] ?? 0) + 1;
  }
  return counts;
}
