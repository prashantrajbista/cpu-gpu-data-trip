# CPU and GPU Data Trip

An interactive 3D model that follows data through a CPU and a GPU, side by side, from the whole computer down to one transistor.

**[Open it in your browser](https://prashantrajbista.github.io/cpu-gpu-data-trip/)**

[![The Memory replies stop: RAM sends 16 numbers to the CPU while twelve memory chips send 32 numbers each to the GPU](screenshot.png)](https://prashantrajbista.github.io/cpu-gpu-data-trip/)

## What it shows

Both chips get the same job: add up a list of 16 million numbers, which fills 64 MB of memory. You follow the data through ten stops. Each stop plays once, then waits until you press Next.

The stops cover six levels:

| Level | What you compare |
|---|---|
| Computer | The CPU reads main memory. The GPU has its own memory, and the list has to be copied there first. |
| Chip | 8 large CPU cores next to 128 small GPU blocks. |
| Core | How much area goes to control, memory and arithmetic. |
| Timeline | How long each side waits for data, and what it does meanwhile. |
| Logic | The adder circuit. Click its inputs to flip the bits. |
| Transistor | The switch that both chips are built from. |

You can also choose where the numbers are found, from the nearest cache to main memory, and see how the trip and the fetch time change.

## Controls

| Input | Action |
|---|---|
| Next and Back, or right/left arrows | Change stop |
| Level names, or up/down arrows | Change level |
| Pause button, or Space | Pause or replay the current stop |
| Drag | Turn the model |
| Scroll, or + and - | Zoom (0 resets) |
| Hover or tap a part, label or underlined word | See what it means |

## Run it locally

You need Node.js 20.6 or newer.

```sh
git clone https://github.com/prashantrajbista/cpu-gpu-data-trip.git
cd cpu-gpu-data-trip
npm install
npm start
```

This prints a local address and opens it in your browser. Pass `--no-open` to skip opening, or set `PORT` to fix the port:

```sh
PORT=3000 npm start -- --no-open
```

To run it without cloning:

```sh
npx github:prashantrajbista/cpu-gpu-data-trip
```

## How it is built

The whole page is `index.html`, with no build step. It uses [three.js](https://threejs.org), which loads from a CDN on the hosted page. `cli.js` is a small local server that swaps the CDN for the installed copy, so the 3D model also works offline.

Run the tests with `npm test`. GitHub Pages serves the `main` branch, so a push to `main` updates the site.

## Where the numbers come from

The figures describe an eight-core Zen 4 desktop CPU with dual-channel DDR5-5600, and an RTX 4090 on PCIe 4.0 x16. Bandwidths are peak figures. GPU fetch times are rounded estimates, because I found no published figures for this card. Layouts are simplified and do not copy real chips.

- [Zen 4 memory measurements](https://chipsandcheese.com/p/amds-zen-4-part-2-memory-subsystem-and-conclusion)
- [RTX 4090 measurements](https://chipsandcheese.com/p/microbenchmarking-nvidias-rtx-4090)
- [Nvidia Ada architecture paper](https://images.nvidia.com/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf)
