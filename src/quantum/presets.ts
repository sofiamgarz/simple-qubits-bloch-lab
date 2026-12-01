import type { GateOp } from "./gates";

export interface CircuitPreset {
  id: string;
  name: string;
  description: string;
  numQubits: number;
  ops: GateOp[];
}

export const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: "superposition",
    name: "Single-Qubit Superposition",
    description: "Applies Hadamard + T phase rotation to move |0> onto the equator.",
    numQubits: 1,
    ops: [
      { id: "p1", gate: "H", target: 0 },
      { id: "p2", gate: "T", target: 0 },
    ],
  },
  {
    id: "bell",
    name: "Bell State |Phi+>",
    description: "Maximal 2-qubit entanglement: each reduced qubit has radius 0, purity 0.5, S = 1 bit.",
    numQubits: 2,
    ops: [
      { id: "b1", gate: "H", target: 0 },
      { id: "b2", gate: "CNOT", control: 0, target: 1 },
    ],
  },
  {
    id: "ghz3",
    name: "3-Qubit GHZ State",
    description: "Tripartite entanglement (|000> + |111>)/sqrt(2).",
    numQubits: 3,
    ops: [
      { id: "g1", gate: "H", target: 0 },
      { id: "g2", gate: "CNOT", control: 0, target: 1 },
      { id: "g3", gate: "CNOT", control: 1, target: 2 },
    ],
  },
  {
    id: "qft2",
    name: "2-Qubit QFT",
    description: "Quantum Fourier Transform on |10> showing phase interference across computational basis.",
    numQubits: 2,
    ops: [
      { id: "q0", gate: "X", target: 0 },
      { id: "q1", gate: "H", target: 0 },
      { id: "q2", gate: "CZ", control: 1, target: 0 },
      { id: "q3", gate: "H", target: 1 },
      { id: "q4", gate: "SWAP", control: 0, target: 1 },
    ],
  },
];
