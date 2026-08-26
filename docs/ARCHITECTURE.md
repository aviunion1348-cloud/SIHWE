# Architecture

## The loop

Five stages run on every node, continuously, with no cloud in the safety path.

**Sense.** A Coral TPU runs YOLOv8n quantised to INT8 at 25 frames per second, 60 ms per frame, inside a 6 W envelope. An inductive loop controller supplies a magnetometer delta, an IMU supplies impact acceleration, and a weather feed supplies the surface state. Every frame carries a signature.

**Verify.** The Verifier agent fuses the vision event, the loop delta and the human confirm ring. Anything below 99.7 percent fused confidence is rejected before a Tier 2 or Tier 3 dispatch. The target false positive rate is at or under 1.8 percent.

**Decide.** The priority auction settles every 20 ms. The tier table is a Go constant compiled into the binary. Agents cannot demote a Tier 3.

**Heal.** Heartbeats gossip every second with a five second loss threshold. Relay election completes in 1.8 s. Over the air updates roll back on boot failure. Logs are signed and forwarded when the wide area network returns.

**Audit.** The Auditor agent signs every decision with ed25519. The log is append only and answerable to a Right to Information request in seconds rather than months.

## Node hardware

| Component | Part | Cost |
| --- | --- | --- |
| Compute | Raspberry Pi CM4 with carrier | ₹5,200 |
| Inference | Google Coral USB accelerator, 4 TOPS INT8, 2 W | ₹4,500 |
| Radio | Semtech SX1276, LoRa 868 MHz | ₹1,100 |
| Power | 15 W solar, 12 h LiFePO4, MPPT | ₹3,800 |
| Sensing | IR and visible camera, IP65 enclosure | ₹3,400 |
| | **Fully loaded** | **₹18,000** |

Steady state draw is 4.8 W per node, roughly 42 kWh per year, against about 240 kWh for a conventional AC signal controller.

## Firmware

Go 1.22, standard library only, a single static binary of about 9 MB per node. Over the air updates are ed25519 signed with automatic rollback on failed boot. The audit log is append only. The operator console is static HTML, CSS and JavaScript with no build step, served by the same binary and reading directly from the event log.

## The agent layer

Five bounded tool using agents share the Go runtime.

| Agent | Responsibility | Tool calls |
| --- | --- | --- |
| Verifier | Fuses the three consensus rings, applies the confidence floor | 4 |
| Dispatcher | Selects and load balances the receiving facility | 6 |
| Corridor Planner | Solves the route and computes signal arm times | 5 |
| Comms | Pages the trauma bay, blood bank and surgeon | 7 |
| Auditor | Signs every decision into the append only log | 4 |

Each agent runs as a separate operating system process under seccomp. The allow list is compiled in rather than prompt driven, so an agent cannot allocate a new tool at runtime. This is what makes prompt injection through a malicious update a firmware signing problem rather than an agent behaviour problem, and firmware signing is a problem with a known solution.

## The web console in this repository

A React and TypeScript build served as static files. It exists to demonstrate the decision logic against real geography, and it shares no code path with the node firmware.

**Atlas.** `public/atlas/graph.json` holds 138,032 nodes and 242,595 directed edges as quantised integers at 1e-5 degrees, finer than consumer GPS. On load it is decoded into `Float64Array` for coordinates and `Int32Array` for the adjacency linked list. The naive object form costs about 40 MB of heap; the packed form costs under 4 MB.

**Router.** A star with a binary heap over the typed adjacency. The heuristic is great circle distance divided by 80 km/h, the fastest sustained speed in the pilot area, which keeps it admissible. Scratch arrays are reused across calls under an epoch stamp so a replan allocates nothing. Snapping uses a spatial hash on a 440 m cell with ring expansion.

**Corridor planner.** Filters the facility pool on capability first and only then sorts on time, so a closer hospital that cannot treat the case is never selected. Time dominates the score and occupancy breaks ties. Signal arm times are computed from the responder speed profile against cumulative distance along the solved polyline, not from a flat offset.

**Audio.** Every cue is synthesised through WebAudio at runtime. Nothing is fetched, so the console keeps its acoustic feedback offline. The loudest cue peaks near -12 dBFS.

## Data flow

```
camera ──┐
loop ────┼──> Verifier ──> Priority Auction ──> Corridor Planner ──> signal cascade
IMU  ────┘        │              │                      │
                  └──────────────┴──────────────────────┴──> Auditor ──> append only log
                                                                              │
                                                          (WAN available) ────┴──> archive
```

Nothing in the safety path waits on the wide area network. The archive hop is the only cloud dependency and it is asynchronous.
