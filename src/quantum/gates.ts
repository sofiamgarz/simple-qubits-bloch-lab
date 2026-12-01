import { C0, C1, CI, c, expI, type Complex } from "./complex";

export type GateName = "I" | "X" | "Y" | "Z" | "H" | "S" | "T" | "Rx" | "Ry" | "Rz" | "CNOT" | "CZ" | "SWAP";

export interface GateOp {
  id: string;
  gate: GateName;
  target: number;
  control?: number;
  theta?: number;
}

export type Matrix2x2 = [[Complex, Complex], [Complex, Complex]];

const INV_SQRT2 = Math.SQRT1_2;

export function singleQubitMatrix(gate: GateName, theta = Math.PI / 2): Matrix2x2 {
  switch (gate) {
    case "I":
      return [
        [C1, C0],
        [C0, C1],
      ];
    case "X":
      return [
        [C0, C1],
        [C1, C0],
      ];
    case "Y":
      return [
        [C0, c(0, -1)],
        [CI, C0],
      ];
    case "Z":
      return [
        [C1, C0],
        [C0, c(-1, 0)],
      ];
    case "H":
      return [
        [c(INV_SQRT2), c(INV_SQRT2)],
        [c(INV_SQRT2), c(-INV_SQRT2)],
      ];
    case "S":
      return [
        [C1, C0],
        [C0, CI],
      ];
    case "T":
      return [
        [C1, C0],
        [C0, expI(Math.PI / 4)],
      ];
    case "Rx":
      return [
        [c(Math.cos(theta / 2)), c(0, -Math.sin(theta / 2))],
        [c(0, -Math.sin(theta / 2)), c(Math.cos(theta / 2))],
      ];
    case "Ry":
      return [
        [c(Math.cos(theta / 2)), c(-Math.sin(theta / 2))],
        [c(Math.sin(theta / 2)), c(Math.cos(theta / 2))],
      ];
    case "Rz":
      return [
        [expI(-theta / 2), C0],
        [C0, expI(theta / 2)],
      ];
    default:
      throw new Error(`Not a single-qubit gate: ${gate}`);
  }
}
