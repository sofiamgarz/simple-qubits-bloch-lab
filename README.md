# Simple Qubits · Quantum Circuit & Bloch Sphere Lab

An interactive **TypeScript + React** quantum circuit simulator and 3D Bloch sphere visualizer built for **[Simple Qubits](https://simplequbits.com)**.

## Features

- **Exact 1–4 Qubit Statevector Engine (`src/quantum/simulator.ts`):** Pure TypeScript complex linear algebra supporting `I, X, Y, Z, H, S, T, Rx(θ), Ry(θ), Rz(θ), CNOT, CZ, SWAP`.
- **Partial Trace & Entanglement Diagnostics:** Computes each qubit's reduced density matrix $\rho_k = \text{Tr}_{-k}(|\psi\rangle\langle\psi|)$, Bloch coordinates $(x, y, z) = (\text{Tr}(\rho_k X), \text{Tr}(\rho_k Y), \text{Tr}(\rho_k Z))$, purity $\text{Tr}(\rho_k^2) \in [0.5, 1.0]$, and von Neumann entanglement entropy $S(\rho_k)$ in bits.
- **Interactive 3D Bloch Sphere (`src/components/BlochSphere.tsx`):** Drag-to-rotate orthographic 3D projection where entangled qubits visibly shrink toward the origin ($|\vec{r}| = 0$ for maximal Bell entanglement).
- **Presets & Shot Sampler:** One-click presets (Superposition, Bell $|\Phi^+\rangle$, 3-qubit GHZ, 2-qubit QFT) and seeded 1,024-shot Born-rule measurement sampling.

## Local Development & Verification

```bash
npm install
npm test        # Vitest unit suite (unitarity, Bloch states, Bell purity=0.5, Born sampling)
npm run build   # Strict TypeScript check + production Vite bundle
npm run dev     # Launch interactive lab locally
```
