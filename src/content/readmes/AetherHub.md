# AETHER: Autonomous Purple Team & Detection Engineering Platform

[![Fedora Linux](https://img.shields.io/badge/OS-Fedora%20Linux-0B579C?style=flat&logo=fedora&logoColor=white)](https://getfedora.org/)
[![Python 3.12+](https://img.shields.io/badge/Python-3.12%20%7C%203.14-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![NATS JetStream](https://img.shields.io/badge/EventBus-NATS%20JetStream-27AAE1?style=flat&logo=natsdotio&logoColor=white)](https://nats.io/)
[![ClickHouse](https://img.shields.io/badge/OLAP-ClickHouse-FFCC01?style=flat&logo=clickhouse&logoColor=black)](https://clickhouse.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---


## 1. System Overview & Executive Summary

<p align="justify">
AETHER is an enterprise-grade, closed-loop Purple Team emulation and detection engineering platform designed specifically for advanced security operations on Fedora Linux workstations and servers. The platform unifies adversarial activity emulation (Red Team) and defensive telemetry analysis (Blue Team) into a deterministic validation and rule synthesis lifecycle. By correlating low-level process and network artifacts with offensive execution windows in real time, security visibility gaps are identified mathematically rather than heuristically.
</p>

### 1.1. Core Architectural Paradigm

<p align="justify">
Traditional defensive verification suffers from a temporal disconnect between adversarial actions and security log aggregation. AETHER eliminates this disparity through strict execution tagging: every offensive action is assigned a globally unique UUIDv4 token and nanosecond-precision timestamps (<code>start_ns</code>, <code>end_ns</code>). Defensive sensors capture host and network telemetry continuously, normalising disparate system events into Open Cybersecurity Schema Framework (OCSF v1.3.0) representations.
</p>

### 1.2. The Closed-Loop Telemetry & Validation Lifecycle

<p align="justify">
The operational methodology of AETHER relies on a four-stage cyclic pipeline:
</p>

1. **Emulation Execution:** Adversarial primitives or Atomic Chains are executed safely without interactive shell interpreters, generating deterministic telemetry footprints.
2. **Telemetry Ingestion & Normalisation:** Telemetry is gathered from network interfaces via BPF-filtered packet capture and Linux system log streams (Auditd, Journalctl, Syslog), normalised into OCSF schemas, and persisted.
3. **Temporal & Semantic Correlation:** The Purple Correlation Engine queries the exact temporal window, filtering telemetry by PID, binary name, argument signatures, and target addresses. Sigma detection rules are evaluated to produce a formal tri-state classification.
4. **Autonomous Synthesis & Verification:** Unmonitored actions trigger the AI Detection Synthesizer to generate deterministic Sigma and YARA rules. An automated closed-loop verification run executes immediately to mathematically confirm state progression to <code>DETECTED</code>.

---

## 2. Architectural Design & Subsystem Breakdown

### 2.1. Red Engine: Adversary Emulation & Process Isolation

<p align="justify">
The Red Engine (<code>backend/red_engine/runner.py</code>) provides asynchronous command orchestration through <code>asyncio.create_subprocess_exec</code>. The use of shell interpreters (<code>shell=True</code>) is strictly prohibited across all executors to eliminate command-injection risks and prevent side-channel parameter modification.
</p>

- **Process Tagging:** Each execution generates an <code>execution_uuid</code>, records parent PID and child PID, maps specific MITRE ATT&CK techniques, captures standard output and standard error line by line, and dispatches real-time events over NATS JetStream topic <code>aether.red.exec</code>.
- **Atomic Chains:** Multi-stage adversarial sequences can be executed sequentially via the <code>/api/v1/red/chain</code> interface, facilitating automated regression testing across multi-vector emulation scenarios.

### 2.2. Blue Engine: Multi-Sensor Telemetry Acquisition & OCSF Normalization

<p align="justify">
The Blue Engine (<code>backend/blue_engine/collector.py</code>) coordinates continuous telemetry acquisition across multiple host sensors:
</p>

- **Network Packet Capture:** An asynchronous wrapper around <code>tcpdump</code> captures Layer 3 and Layer 4 headers using Berkeley Packet Filters (BPF), parsing source/destination IPv4/IPv6 addresses, protocol identifiers, and payload signatures into OCSF Network Activity (Class UID <code>4001</code>).
- **Host Audit & Syslog Stream:** System activity is streamed via <code>journalctl</code> and Syslog integrations, mapping process executions, user privilege transitions, and syscall invocations into OCSF Process Activity (Class UID <code>1007</code>).
- **JSON Telemetry Watcher:** Dedicated file-tailing and batch-ingestion endpoints consume third-party sensor outputs (e.g., Wazuh, Falco, Zeek, Suricata) directly into the telemetry pipeline.

### 2.3. Event Bus Topology & High-Throughput JetStream Ingestion

<p align="justify">
AETHER utilises NATS JetStream 2.11+ as an enterprise-grade message backbone. The stream <code>AETHER_EVENTS</code> encapsulates five primary subject domains:
</p>

- `aether.red.>`: Dispatched upon invocation, stdout streaming, and completion of adversarial primitives.
- `aether.blue.>`: Emitted by network and system telemetry collection sensors.
- `aether.correlate.>`: Published upon completion of temporal correlation calculations.
- `aether.detect.>`: Fired when detection rule engines identify positive matches.
- `aether.synth.>`: Published when new Sigma or YARA rules are generated or verified.

### 2.4. Dual-Engine Storage Architecture (ClickHouse OLAP & SQLite WAL)

<p align="justify">
Telemetry persistence implements a high-resiliency dual-engine mechanism (<code>backend/internal/store/database.py</code>):
</p>

- **Primary OLAP Engine:** ClickHouse 24.12+ provides columnar analytical storage capable of indexing tens of millions of OCSF records with nanosecond-timestamp filtering.
- **High-Performance Fallback:** In the absence of containerised ClickHouse instances, AETHER automatically falls back to SQLite operating under Write-Ahead Logging (<code>PRAGMA journal_mode=WAL</code>) and synchronous normal mode, guaranteeing uninterrupted operation across isolated assessment environments.

### 2.5. Purple Intelligence Brain: Algorithmic Correlation & MTTD Quantification

<p align="justify">
The Correlation Engine (<code>backend/blue_engine/correlator.py</code>) cross-references execution parameters against defensive telemetry within the time window $[t_{start\_ns}, t_{end\_ns}]$. Every execution is classified into one of three mutually exclusive mathematical states:
</p>

<p align="justify">
$$\text{Verdict} = \begin{cases} 
\text{DETECTED} & \text{if } |T_{matched}| > 0 \land |R_{triggered}| > 0 \\ 
\text{TELEMETRY\_ONLY} & \text{if } |T_{matched}| > 0 \land |R_{triggered}| = 0 \\ 
\text{BLIND\_SPOT} & \text{if } |T_{matched}| = 0 
\end{cases}$$
</p>

<p align="justify">
For executions classified as <code>DETECTED</code>, the Mean Time to Detect (MTTD) metric is computed deterministically as the delta between the initial execution timestamp and the earliest correlated detection event:
</p>

<p align="justify">
$$\text{MTTD}_{\text{ms}} = \frac{\max(0, t_{\text{detection\_ns}} - t_{\text{start\_ns}})}{1\,000\,000}$$
</p>

### 2.6. Detection Engineering Pipeline: Automated Sigma & YARA Rule Synthesis

<p align="justify">
When an execution yields <code>TELEMETRY_ONLY</code> or <code>BLIND_SPOT</code>, the AI Detection Synthesizer (<code>backend/purple_ai/sigma_synthesizer.py</code>) processes the offensive command parameters, binary paths, and raw telemetry context. It constructs production-ready Sigma YAML detection rules targeting process creation and network connection log sources, as well as binary-hunting YARA signatures.
</p>

<p align="justify">
Upon rule compilation, the optional <strong>Auto-Verify Loop</strong> re-executes the exact command parameters in a controlled sub-process. The resulting telemetry is re-evaluated against the newly generated rule to mathematically demonstrate that the status has transitioned from unmonitored to <code>DETECTED</code>.
</p>

### 2.7. Interactive Terminal Multiplexer: PTY Subsystem over WebSockets

<p align="justify">
For frameworks requiring bidirectional user interaction (e.g., Sliver C2, Evilginx3, Metatron, OpenCode, Sherlock, Seeker), the PTY Manager (<code>backend/red_engine/pty_manager.py</code>) couples asynchronous pseudo-terminals (<code>pty.openpty()</code>) with persistent <code>tmux</code> sessions. Full terminal I/O, VT100 control codes, and window-resize ioctl events (<code>TIOCSWINSZ</code>) are bridged over WebSockets directly to xterm.js instances in the browser.
</p>

### 2.8. AETHER Knowledge & Detections Vault

<p align="justify">
The platform maintains an Obsidian-compatible Markdown vault structured under <code>aether_vault/</code>:
</p>

- `00_Architecture/`: Formal technical documentation and operational runbooks.
- `01_Playbooks_Purple/`: Standardised Red/Blue adversarial execution playbooks.
- `02_Detections_Sigma_YARA/`: Auto-generated and verified detection rules with metadata frontmatter.
- `03_Execution_Reports/`: Automated Markdown summaries of correlation sessions and MTTD metrics.
- `04_CTI_Knowledge/`: Indexed references to threat intelligence repositories (Awesome-Red-Teaming, mthcht, LOLBins).

### 2.9. Tactical Glassmorphic HUD & Generative UI Specifications

<p align="justify">
The dashboard interface is structured under a high-fidelity 3D glassmorphic cyber-operations paradigm, featuring translucent blurred card backdrops, glowing indicator vectors, and responsive status animations. For generative design systems and image creation models, the formal design prompt specification is structured as follows:
</p>

> **Generative Image & UI Design Prompt Specification:**
> *"A highly detailed, futuristic Cyber Security & Purple Team dashboard screenshot named 'AETHER: Purple Hub' by 'PurpleTeam' with an ultra-professional, 3D glassmorphic UI/UX (frosted glass, blur backdrop, glowing neon cyber-grids) using a deep purple, electric blue, radioactive green, and crimson color scheme.
> The interface is dense, running on Fedora Linux, displaying dual cyber ops.
> Barra Superior: Translucent header featuring 'Æ AETHER [ PURPLE HUB ] [ FEDORA // LIVE ]' with glowing indicators, navigation tabs ('Split View', 'MITRE Matrix', 'Log Analyzer', 'Attack DB', 'AETHER Vault'), and live metrics strip ('EMULATIONS: 8', 'DETECTION RATE: 62.5%', 'COVERAGE: 74.2%', 'AVG MTTD: 142ms', 'ACTIVE SENSORS: 34').
> Columna Izquierda (Red Engine): A frosted-glass card 'Adversary Operations (Red Engine)' showing 'Direct Binary Execution' tool selection dropdown, arguments, and a vibrant glowing 'EXEC' button. Below, 'Atomic Emulation Chains' displaying active multi-stage sequences with progress bars and 'READY/EXECUTING' states, and a glowing 'RUN CHAIN' button. At the bottom, an interactive TTY Unix console ('Sliver C2' active tab) displaying colorized audit outputs, a faint map silhouette on the background, tmux panel controls, and a green system bar at the bottom.
> Columna Derecha (Blue Engine): A glassmorphic 'Detection & Telemetry' panel containing 'Last Execution Correlation' with metadata and digital flow connection vectors mapping red actions to detection events, vibrant buttons for 'Synthesize Rule' (purple glow) and 'Re-Test & Verify' (green). Below, a scrolling 'Live OCSF Telemetry Bus' showing timestamped network and process activity log alerts with colorful indicators. At the bottom right, a futuristic 'PURPLE BRAIN AI' box featuring AI neural wave graph animations, custom bot icon, and dynamic rule-building status text ('Generating Sigma Rule...').
> The visuals include glowing dots, status pulses, tiny connection lines, translucent blur patterns, and ambient data graphics backlighting the dark, high-end dashboard interface."*

---

## 3. End-to-End Workflow & Diagrammatic Representation

<p align="center">
  <br>
  <b>Figure 2: Closed-Loop Emulation, Correlation, and Rule Synthesis Architecture</b>
</p>

```mermaid
flowchart TD
    subgraph Adversary ["1. Red Engine (Adversary Emulation)"]
        UI_Trigger["Tactical UI / Atomic Chains"] --> Runner["Async Subprocess Runner"]
        PTY["PTY / Tmux Multiplexer"] --> Runner
        Runner -->|UUIDv4 + start_ns / end_ns| RedExec["Execution Event (JSON/stdout)"]
    end

    subgraph Bus ["2. Event Bus & Storage Tier"]
        RedExec --> NATS["NATS JetStream (aether.red.exec)"]
        NATS --> Store["ClickHouse OLAP / SQLite WAL"]
    end

    subgraph Defender ["3. Blue Engine (Telemetry & Sensors)"]
        TCPDump["tcpdump Packet Sniffer"] --> Collector["Async Telemetry Collector"]
        Syslog["Auditd / Journalctl / Syslog"] --> Collector
        Collector -->|Normalized OCSF v1.3.0| Store
    end

    subgraph Brain ["4. Purple Intelligence Brain"]
        Store --> Correlator["Correlation Engine"]
        Correlator -->|Calculate MTTD & Delta| TriState{"Tri-State Classification"}
        TriState -->|Telemetry + Rule| Green["DETECTED (Green)"]
        TriState -->|Telemetry Only| Yellow["TELEMETRY_ONLY (Yellow)"]
        TriState -->|Zero Trace| Red["BLIND_SPOT (Red)"]
        
        Yellow --> AISynth["AI Sigma/YARA Synthesizer"]
        Red --> AISynth
        AISynth -->|Generate Rule| Vault["AETHER Vault & Rules DB"]
        AISynth -->|Re-Test Attack| Runner
    end
```

<p align="center">
  <sub>Figure 1 depicts the continuous data flow between the adversarial emulation layer, defensive telemetry ingestion, dual storage backend, and the automated AI synthesis feedback loop.</sub>
</p>

---

## 4. Supported Security Arsenal & Binary Toolchain

<p align="justify">
AETHER integrates natively with security binaries discovered in standard binary locations on the <code>PATH</code> (user-local, Go and system bin directories):
</p>

<p align="center">
  <b>Table 1: Integrated Security Toolchain by Operational Category</b>
</p>

| Category | Discovered Binaries & Modules | Primary Operational Purpose |
|:---|:---|:---|
| **Reconnaissance & Surface Mapping** | `nmap`, `subfinder`, `amass`, `dnsx`, `httpx`, `naabu`, `katana`, `gau`, `tlsx` | Network surface mapping, active port scanning, and asset enumeration. |
| **Vulnerability Assessment** | `nuclei`, `sqlmap`, `dalfox`, `crlfuzz`, `nikto`, `wpscan` | Automated template scanning, SQL injection, XSS, and CRLF validation. |
| **Fuzzing & Parameter Discovery** | `ffuf`, `gobuster`, `dirsearch`, `arjun` | High-speed directory busting, API endpoint discovery, and HTTP parameter mining. |
| **Passive OSINT & URL Mining** | `theHarvester`, `waybackurls`, `anew` | Passive email harvesting, archive URL discovery, and targeted artifact deduplication. |
| **Web Fingerprinting** | `whatweb`, `wafw00f` | Technology stack identification and WAF rule profiling. |
| **Containers & Infrastructure** | `trivy`, `containerlab` | Container vulnerability scanning and declarative network emulation topologies. |
| **Host & Binary Auditing** | `ss`, `lsof`, `auditctl`, `objdump`, `strings`, `hexdump`, `bandit`, `checksec`, `ROPgadget` | Local socket inspection, open file tracking, Linux audit rules, binary decompilation, and static security auditing. |
| **Local AI Inference Engine** | `ollama` | Offline local LLM reasoning and offensive prompt orchestration. |
| **Traffic Inspection & Telemetry** | `mitmproxy`, `tcpdump` | Network flow analysis, Layer 3/4 packet capture, and PCAP generation. |
| **Binary Exploitation & RE** | `angr`, `z3`, `pwntools` | Symbolic execution, constraint solving, and exploit generation. |
| **Command & Control / AI & OSINT** | `Sliver C2`, `Evilginx3`, `GoPhish`, `PEASS-ng`, `BloodHound`, `Metatron`, `OpenCode`, `Sherlock`, `PhoneInfoga`, `Seeker` | Advanced adversary simulation, phishing infrastructure, OSINT tracking, and AI-assisted workflows. |

---

## 5. MITRE ATT&CK Matrix Alignment & Atomic Chains Execution

<p align="justify">
AETHER maps all tool executions to MITRE ATT&CK Enterprise techniques. The dynamic matrix view visualises current detection posture using a live four-colour gradient:
</p>

- **Untested (Slate):** No emulation has been performed for this technique.
- **Blind Spot (Crimson):** Emulation completed with zero matching defensive telemetry recorded.
- **Telemetry Only (Amber):** Telemetry was logged, but no detection rule triggered an alert.
- **Detected (Emerald):** Emulation was detected by an active Sigma or YARA rule with an associated MTTD.

<p align="justify">
Adversary emulation can be structured into Atomic Chains via JSON payloads, executing multi-stage adversary tactics sequentially (e.g., Discovery $\rightarrow$ Credential Access $\rightarrow$ Lateral Movement).
</p>

---

## 6. Technical Specifications & OCSF Schema Mapping

<p align="justify">
All ingested telemetry events are normalised to OCSF schema definitions (version 1.3.0):
</p>

<p align="center">
  <b>Table 2: OCSF Event Class Mapping in AETHER</b>
</p>

| OCSF Class Name | Class UID | Description | Extracted Key Attributes |
|:---|:---:|:---|:---|
| `process_activity` | `1007` | Process spawning, execution, and termination. | `process.name`, `process.cmdline`, `process.pid`, `actor.user.name` |
| `network_activity` | `4001` | Inbound and outbound network connection flows. | `src_endpoint.ip`, `dst_endpoint.ip`, `dst_endpoint.port`, `connection_info.protocol_name` |
| `dns_activity` | `4003` | Name resolution requests and query responses. | `query.hostname`, `query.type`, `rcode` |
| `http_activity` | `4002` | HTTP/HTTPS requests, methods, and status codes. | `http_request.url`, `http_request.http_method`, `http_response.status_code` |
| `detection_finding`| `2004` | Matched alerts emitted by Sigma/YARA rules. | `finding.title`, `finding.uid`, `severity_id`, `analytic.name` |

---

## 7. System Prerequisites & Environment Preparation

<p align="justify">
AETHER is optimised for Fedora Linux 40+ environments. The following core dependencies must be available on the host system:
</p>

- **Operating System:** Fedora Linux Workstation/Server (SELinux in Enforcing mode supported).
- **Python Runtime:** Python 3.12 or Python 3.14 with `pip` and `venv`.
- **Terminal Multiplexer:** `tmux` 3.2+ (required for PTY session persistence).
- **Network Capture Utility:** `libpcap` and `/usr/bin/tcpdump`.
- **Container Engine:** `podman` (with `podman compose`) or `docker` (with `docker compose`).

---

## 8. Installation & Deployment Procedures

### 8.1. Automated Bootstrap Execution

<p align="justify">
The master script <code>start-aether.sh</code> automatically provisions isolated virtual environments, checks binary prerequisites, starts containerised infrastructure, and launches the unified server:
</p>

```bash
cd AetherHub
chmod +x start-aether.sh
./start-aether.sh
```

<p align="justify">
The script executes the following orchestrated sequence:
</p>

1. Verifies the presence of Python 3.12+, `tmux`, and the active container runtime (`podman` or `docker`).
2. Configures a clean virtual environment (`.venv`) and installs packages defined in `backend/requirements.txt`.
3. Deploys NATS JetStream and ClickHouse via `infra/compose.yml` (enforcing `:Z` SELinux labels).
4. Verifies project directory integrity and initializes the `aether_vault/` folder structure.
5. Launches the Uvicorn ASGI server hosting the FastAPI backend and mounting the Tactical UI on port `8000`.

### 8.2. Manual Step-by-Step Provisioning

<p align="justify">
For custom environments or continuous integration pipelines, services may be initialized manually:
</p>

```bash
# 1. Navigate to project root and provision Python virtual environment
cd AetherHub
python3 -m venv .venv
source .venv/bin/activate

# 2. Install Python backend dependencies
pip install --upgrade pip
pip install -r backend/requirements.txt

# 3. Deploy containerized event bus and analytical store
cd infra
podman compose up -d   # Alternatively: docker compose up -d
cd ..

# 4. Launch unified AETHER backend and frontend server
python3 -m uvicorn backend.main:app --host localhost --port 8000 --reload
```

<p align="justify">
Following startup, the Tactical Web Interface is accessible at <code>http://localhost:8000/</code>, with OpenAPI documentation available at <code>http://localhost:8000/docs</code>.
</p>

---

## 9. Comprehensive API & WebSocket Interface Specification

### 9.1. System Health & Catalog Discovery

<p align="center">
  <b>Table 3: System Health & Tool Discovery Endpoints</b>
</p>

| HTTP Verb | Path | Request Body | Response Type | Description |
|:---:|:---|:---:|:---:|:---|
| `GET` | `/health` | None | `HealthResponse` | Evaluates NATS, ClickHouse/SQLite status, and active session counts. |
| `GET` | `/api/v1/tools` | None | `dict` | Returns the catalog of all 25 detected security binaries and paths. |
| `GET` | `/api/v1/directories` | None | `dict` | Enumerate configured directories and paths in the AETHER ecosystem. |

### 9.2. Offensive Emulation (Red Engine)

<p align="center">
  <b>Table 4: Adversary Emulation Endpoints</b>
</p>

| HTTP Verb | Path | Request Body | Response Type | Description |
|:---:|:---|:---:|:---:|:---|
| `POST` | `/api/v1/red/execute` | `ExecuteToolRequest` | `ExecutionRecord` | Spawns an offensive CLI tool asynchronously with UUIDv4 tracking. |
| `GET` | `/api/v1/red/executions` | None | `list[ExecutionRecord]` | Lists recent execution records with timestamps and return codes. |
| `GET` | `/api/v1/red/executions/{uuid}` | None | `ExecutionRecord` | Fetches complete execution metadata and buffered stdout/stderr lines. |
| `POST` | `/api/v1/red/executions/{uuid}/kill` | None | `StatusResponse` | Terminates an active offensive subprocess via SIGTERM/SIGKILL. |
| `POST` | `/api/v1/red/chain` | `AtomicChainRequest` | `AtomicChainResponse` | Executes an ordered multi-step adversary emulation chain. |

#### Example: Tool Execution Payload

```json
POST /api/v1/red/execute
Content-Type: application/json

{
  "tool_name": "nmap",
  "arguments": ["-sS", "-p", "80,443,8000", "localhost"],
  "mitre_technique_id": "T1046",
  "mitre_technique_name": "Network Service Discovery",
  "timeout": 120.0
}
```

### 9.3. Telemetry Collection & Ingestion (Blue Engine)

<p align="center">
  <b>Table 5: Defensive Telemetry Endpoints</b>
</p>

| HTTP Verb | Path | Request Body | Response Type | Description |
|:---:|:---|:---:|:---:|:---|
| `POST` | `/api/v1/blue/tcpdump/start` | `TcpdumpStartRequest` | `dict` | Initiates packet capture with custom interface and BPF filters. |
| `POST` | `/api/v1/blue/syslog/start` | `SyslogStartRequest` | `dict` | Starts a continuous systemd journal telemetry collector. |
| `POST` | `/api/v1/blue/logs/ingest` | `JsonIngestRequest` | `dict` | Ingests pre-recorded JSON telemetry events into the store. |
| `POST` | `/api/v1/blue/logs/watch` | `JsonWatchRequest` | `dict` | Spawns a background task tailing an active JSON log file. |
| `GET` | `/api/v1/blue/collectors` | None | `list[str]` | Lists identifiers of all currently running telemetry collectors. |
| `POST` | `/api/v1/blue/collectors/{id}/stop`| None | `StatusResponse` | Gracefully halts an active collector task or process. |
| `GET` | `/api/v1/blue/telemetry` | Query Params (`limit`, `source_type`, `search`) | `list[TelemetryEvent]` | Queries stored telemetry by source type, raw pattern, or execution UUID. |
| `GET` | `/api/v1/blue/telemetry/stats` | None | `dict` | Retrieves aggregated telemetry volumes and sensor breakdown metrics. |
| `POST` | `/api/v1/blue/telemetry/simulate` | `TelemetrySimulateRequest` | `dict` | Ingests realistic synthetic OCSF events (network, process, auth, file) for detection testing. |

### 9.4. Attack Reference & Auditing Database Endpoints

<p align="center">
  <b>Table 6: Attack Knowledge & Reference Endpoints</b>
</p>

| HTTP Verb | Path | Request Body | Response Type | Description |
|:---:|:---|:---:|:---:|:---|
| `GET` | `/api/v1/attack-db/mitre` | Query Params (`query`, `tactic`, `technique_id`, `limit`, `offset`) | `dict` | Queries embedded MITRE Enterprise ATT&CK v16 and LOLBAS/GTFOBins catalogs with live detection verdicts. |

### 9.5. Correlation, MTTD Evaluation, & Rule Synthesis (Purple Brain)

<p align="center">
  <b>Table 7: Correlation & Detection Engineering Endpoints</b>
</p>

| HTTP Verb | Path | Request Body | Response Type | Description |
|:---:|:---|:---:|:---:|:---|
| `GET` | `/api/v1/purple/analytics` | None | `dict` | Computes executive Purple Team metrics: detection rate %, MTTD, and coverage. |
| `POST` | `/api/v1/purple/correlate/{uuid}` | None | `CorrelationResult` | Executes temporal correlation, calculates MTTD, and sets verdict. |
| `GET` | `/api/v1/purple/correlations` | Query Params | `list[CorrelationResult]`| Retrieves historical correlation verdicts across all emulations. |
| `GET` | `/api/v1/purple/correlations/{uuid}`| None | `CorrelationResult` | Fetches correlation result for a specific execution UUID. |
| `POST` | `/api/v1/purple/synthesize` | `SynthesizeRequest` | `SigmaRuleRecord` | Generates a Sigma or YARA rule from an unmonitored execution. |
| `GET` | `/api/v1/purple/rules` | None | `list[SigmaRuleRecord]` | Enumerates all synthesized detection rules stored on disk. |
| `POST` | `/api/v1/purple/rules/{id}/verify`| `VerifyRuleRequest` | `dict` | Re-runs attack emulation to mathematically verify detection. |

#### Example: Correlation Response

```json
{
  "correlation_id": "a9068eaf-b1b3-42ae-ba40-82015de67188",
  "execution_uuid": "136e0c5a-945e-4f62-a2d5-656c193ed23e",
  "verdict": "DETECTED",
  "mttd_ms": 142.521,
  "start_ns": 1792058400000000000,
  "end_ns": 1792058402500000000,
  "matched_telemetry_count": 8,
  "matched_rules": [
    "Detect Offensive Execution of Nmap (T1046)"
  ],
  "telemetry_ids": [
    "net_4001_8a12c4",
    "proc_1007_9d34e1"
  ]
}
```

### 9.6. Knowledge Vault & Bidirectional Synchronization

<p align="center">
  <b>Table 8: Vault Synchronization Endpoints</b>
</p>

| HTTP Verb | Path | Request Body | Response Type | Description |
|:---:|:---|:---:|:---:|:---|
| `POST` | `/api/v1/vault/sync` | None | `ObsidianSyncResult` | Generates Markdown reports for all correlations and rules. |
| `GET` | `/api/v1/vault/notes` | None | `dict` | Indexes tactical notes from CTI and Playbook directories. |

### 9.7. Real-Time Streaming WebSockets

<p align="center">
  <b>Table 9: WebSocket Real-Time Communication Endpoints</b>
</p>

| Protocol | Path | Direction | Description |
|:---:|:---|:---:|:---|
| `WS` | `/ws/pty/{session_id}` | Bidirectional | Interactive terminal bridge connected to persistent `tmux` PTY. |
| `WS` | `/ws/red/exec/{uuid}` | Server-to-Client | Real-time streaming of execution `stdout` and `stderr` lines. |

---

## 10. Operational Security & Hardening Guarantees

<p align="justify">
The operational design of AETHER adheres to rigorous systems security standards:
</p>

1. **Deterministic Argument Vector Dispatch:** All subprocess invocations use explicit argument vectors (<code>*cmd</code>) directly via POSIX <code>execve</code> system calls. No interactive shell (<code>/bin/sh</code>, <code>/bin/bash</code>) is invoked, eliminating command-chaining and shell-expansion vulnerabilities.
2. **Fedora SELinux Enforcing Compliance:** Container mounts defined in <code>infra/compose.yml</code> explicitly declare the <code>:Z</code> volume flag, ensuring container volumes are labeled with the correct private unshared SELinux security context (<code>container_file_t</code>).
3. **Local-First Boundary Isolation:** AETHER requires zero mandatory third-party cloud APIs. Storage, bus transport, correlation logic, and rule generation operate entirely on the local loopback interface (<code>localhost</code>).
4. **Credential Segregation:** Sensitive credentials and API tokens are passed through system environment variables (e.g., <code>AETHER_CH_PASSWORD</code>, <code>AETHER_LLM_KEY</code>) rather than hardcoded configuration files.

---

## 11. Project Directory Anatomy

```
AetherHub/
├── aether_vault/                    # Dedicated AETHER Knowledge & Detections Vault
│   ├── 00_Architecture/             # Architecture manuals and technical specifications
│   │   └── AETHER_Arquitectura_y_Manual.md
│   ├── 01_Playbooks_Purple/         # Tactical Purple Team execution playbooks
│   │   └── Playbook_01_Recon_to_Exploit.md
│   ├── 02_Detections_Sigma_YARA/    # Generated Sigma and YARA rules
│   │   └── sigma_a9068eaf.md
│   ├── 03_Execution_Reports/        # Automated correlation Markdown reports
│   │   └── correlation_136e0c5a.md
│   └── 04_CTI_Knowledge/           # Curated threat intelligence & LOLBins references
│       ├── Awesome-Red-Teaming      # Symlink to curated Red Team knowledge
│       ├── mthcht-awesome-lists     # Symlink to detection engineering lists
│       └── README.md
├── backend/                         # FastAPI core backend service
│   ├── blue_engine/                 # Defensive telemetry collectors and correlation engine
│   │   ├── collector.py             # Network (tcpdump) & system log collectors
│   │   └── correlator.py            # Mathematical correlation & MTTD evaluator
│   ├── config/                      # System configuration & toolchain mappings
│   │   └── config.yaml              # Fedora binary paths, NATS, and ClickHouse configs
│   ├── internal/                    # Core infrastructure abstractions
│   │   ├── bus/                     # NATS JetStream publisher and consumer
│   │   │   └── nats_bus.py
│   │   ├── models/                  # Pydantic schemas (OCSF, execution, correlation)
│   │   │   └── __init__.py
│   │   ├── store/                   # ClickHouse and SQLite WAL persistence layer
│   │   │   └── database.py
│   │   └── config.py                # Configuration loader & validator
│   ├── purple_ai/                   # AI detection rule synthesizer
│   │   └── sigma_synthesizer.py     # Deterministic Sigma/YARA generator & verifier
│   ├── red_engine/                  # Offensive command execution & terminal multiplexer
│   │   ├── pty_manager.py           # Pseudo-terminal WebSocket bridge to persistent tmux
│   │   └── runner.py                # Async subprocess runner (safe argv, no shell=True)
│   ├── rules/                       # Active detection rules catalog
│   │   ├── sigma/                   # Production Sigma rules
│   │   └── yara/                    # Production YARA rules
│   ├── vault_sync/                  # Obsidian synchronization & report generator
│   │   └── obsidian.py              # Frontmatter indexer and report writer
│   ├── main.py                      # FastAPI server (REST endpoints & WebSockets)
│   └── requirements.txt             # Python dependencies
├── frontend/                        # Tactical Purple Team Web Interface
│   ├── public/
│   │   └── index.html               # Single-page app (Tailwind, xterm.js, dynamic matrix)
│   └── package.json                 # Node package configuration
├── infra/                           # Infrastructure definitions (Containerized)
│   ├── clickhouse/                  # ClickHouse configurations & user schemas
│   │   └── config/
│   ├── nats/                        # NATS JetStream server configuration
│   │   └── nats-server.conf
│   └── compose.yml                  # Podman/Docker compose stack (SELinux :Z compliant)
├── start-aether.sh                  # One-click bootstrap & execution script
├── .gitignore                       # Git ignore rules for databases, caches, and logs
├── LICENSE                          # MIT License specification
└── README.md                        # Master project technical documentation
```

---

## 12. Licensing & Compliance Information

<p align="justify">
This software is distributed under the terms of the <a href="LICENSE">MIT License</a>.
</p>

```
MIT License

Copyright (c) 2026 PIKY-505

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
