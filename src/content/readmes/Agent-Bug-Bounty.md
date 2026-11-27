# Autonomous Agentic Security Research Framework (FSM Engine v2)

> [!IMPORTANT]
> **Safe Harbor & Ethical Compliance Disclaimer:** This framework is designed exclusively for authorized defensive security research, vulnerability assessment, and bug bounty hunting conducted under explicit Vulnerability Disclosure Programs (VDPs) and Safe Harbor policies. Unsanctioned scanning or probing of unauthorized infrastructure is strictly prohibited.

---

## 1. Executive Overview & Architectural Philosophy

The **Autonomous Agentic Security Research Framework** is an enterprise-grade, continuous AI-driven vulnerability assessment platform engineered around an **AsyncIO Finite State Machine (FSM Engine v2)**.

Unlike traditional static security scanners that produce inflexible linear outputs, or unbounded LLM loops that deplete API tokens when encountering HTTP 403 barriers, this framework unifies a **deterministic state machine** with a **bounded, FSM-governed ReAct tool-calling loop**. State-of-the-art inference models (`DeepSeek V4.1 Flash` / `Qwen 2.5 72B Instruct`) dynamically evaluate terminal execution outputs, harvest newly discovered subdomains and endpoints, chain multi-step attack vectors (subdomains $\rightarrow$ live hosts $\rightarrow$ crawler endpoints $\rightarrow$ targeted probes), and document verified vulnerabilities with standardized CVSS v3.1 vectors and tier-adjusted bounty estimates.

### 1.1 Core Architectural Highlights

* **Bounded Agentic Hunt Loop:** A ReAct-style JSON tool-calling loop over 20 audited red-team binaries. All state transitions are strictly governed by the Python FSM; the language model selects the next optimal tool only within hard turn, wall-clock, and execution budgets.
* **Detection Layer & Deterministic Probe Sweep:** A dedicated detector module (`src/detectors.py`) turns tool/HTTP output into reproducible finding candidates (exposed secrets/files, Swagger/Actuator, CORS, open redirect, subdomain takeover, error disclosure, nuclei hits). A low-false-positive probe sweep runs independently of the LLM and promotes a candidate to `confirmed` only when an independent re-fetch reproduces it. Targets are prioritized by real findings, not asset counts.
* **Sample-Floor WAF Circuit Breakers:** Evaluates genuine Web Application Firewall (WAF) blocking ratios using a sample floor (`MIN_WAF_SAMPLE=25` responses, `MAX_WAF_403_THRESHOLD=30%`). Triggers one adaptive stealth recovery cycle (rate halving, randomized jitter, proxy rotation, browser JA3 TLS impersonation) prior to an automatic hard halt.
* **Dynamic Asset Harvesting & Feedback Pool:** Raw output from tools (`subfinder`, `amass`, `httpx`, `katana`, `gau`, `ffuf`) is parsed in real time into runtime asset pools (`subdomains`, `live_hosts`, `urls`, `endpoints`) and continuously recycled into agent prompts.
* **Model Context Protocol (MCP) Integration:** Programmatic context enrichment via `PocMap` (PoC credibility verification), an embedded `CVE MCP Server` (interfacing 27 threat intelligence sources: NVD, EPSS, Shodan, VirusTotal, CISA KEV), `HexStrike AI` MCP agents, and `Webhook.site` / `interactsh` out-of-band callback monitors.
* **Deterministic CVSS & Tier-Scaled Bounty Engine:** Financial estimates are calculated deterministically by the Python engine using CVSS severity bands multiplied by program criticality (`Tier 1` = 1.0, `Tier 2` = 0.7, `Tier 3` = 0.45, plus dedicated Data-Protection bands).
* **Decoupled Obsidian Vault Synchronization:** Operational states, telemetry logs, curated methodologies, raw evidence dumps, and final Markdown security reports are synchronized asynchronously to `AABB VAULT`.
* **Multi-Provider LLM Fallback Pipeline:** Zero-downtime inference with automatic cascade from **DeepInfra** $\rightarrow$ **Together AI** $\rightarrow$ **Local Ollama**.
* **Mandatory Human-in-the-Loop (HITL) Verification:** Automated report submission to platform dashboards is strictly disabled; draft assessments require manual researcher verification and reproduction prior to disclosure.

---

## 2. End-to-End System Architecture

```mermaid
%%{init: {'theme': 'dark'}}%%
flowchart TD
    subgraph P1 ["Phase 1: Multi-Provider LLM Inference Engine"]
        DeepInfra["DeepInfra API (DeepSeek V4.1 Flash / Qwen 2.5 72B)"] --> LLM_Router["Async LLM Fallback Router"]
        TogetherAI["Together AI API (Qwen 2.5 72B Instruct)"] --> LLM_Router
        OllamaLocal["Local Ollama Endpoint (Qwen 2.5 / Llama 3.1)"] --> LLM_Router
    end

    subgraph P2 ["Phase 2: FSM Orchestration & Circuit Breakers"]
        FSM["Python AsyncIO FSM Engine v2 (State Orchestrator)"]
        Sanitizer["Context Sanitizer Middleware (ANSI Filter & Cap)"]
        CircuitBreakers["Circuit Breakers (WAF Ratio, Parse Errors, Lockfile)"]
        
        LLM_Router <--> FSM
        FSM <--> Sanitizer
        FSM <--> CircuitBreakers
    end

    subgraph P3 ["Phase 3: Bounded Agentic Hunt & Tool Registry"]
        ReconTools["Recon Suite (subfinder, amass, dnsx, httpx, naabu, katana, gau, tlsx)"]
        ScanTools["Scan Suite (nuclei, ffuf, nmap, whatweb, nikto, wafw00f, wpscan)"]
        ExploitTools["Probe Suite (curl / curl-impersonate, dalfox, sqlmap, crlfuzz, interactsh)"]
        
        Sanitizer <--> ReconTools
        Sanitizer <--> ScanTools
        Sanitizer <--> ExploitTools
        
        ReconTools --> AssetPool["Asset Harvesting Pool (subdomains, live_hosts, urls, endpoints)"]
        ScanTools --> AssetPool
        AssetPool --> FSM
    end

    subgraph P4 ["Phase 4: Threat Intelligence & MCP Layer"]
        FSM <--> MCP_PocMap["PocMap MCP (PoC Trust Verification)"]
        FSM <--> MCP_CVE["CVE MCP Server (NVD, EPSS, Shodan, KEV)"]
        FSM <--> MCP_HexStrike["HexStrike AI MCP (Multi-Agent Tool Suite)"]
        FSM <--> MCP_OOB["Webhook.site / interactsh (OOB Callbacks)"]
    end

    subgraph P5 ["Phase 5: Obsidian Vault & HITL Reporting"]
        FSM --> Vault_State["#lt;vault#gt;/state/execution_state.md"]
        FSM --> Vault_Runs["#lt;vault#gt;/runs/#lt;scope#gt;_#lt;timestamp#gt;/ (SUMMARY.md, main.md, targets/#lt;target#gt;/report.md)"]
        FSM <--> Vault_Methodologies["#lt;vault#gt;/methodologies/ (51 Curated RAG Guides)"]
        Vault_Runs --> HITL_Audit["Human Researcher Review & Safe Harbor Submission"]
    end
```
<p align="center">Figure 1: End-to-End System Architecture</p>

---

## 3. Operational Lifecycle & Control Architecture

The execution lifecycle of the FSM Engine v2 is organized into three mandatory phases: **Pre-flight Checks and Verifications**, **Target Creation and Scope Ingestion**, and **Execution, Guardrails, and Active Hunting**.

### 3.1 Comprobación y Verificaciones (Pre-flight Verifications)

1. **API Credentials & Connectivity Check:** Executed via `src/api_checker.py`, validating active API keys for DeepInfra, Together AI, local Ollama, Shodan, VirusTotal, NVD, and GitHub.
2. **Binary Toolchain Verification:** Executed via `python3 -m src.fsm_engine --init-check`, verifying that all 20 external CLI binaries are present in the system `$PATH`.
3. **Obsidian Vault & Lockfile Check:** Verifies read/write access to `AABB VAULT` and confirms that the emergency halt lockfile (`state/.fsm_circuit_breaker.lock`) is not active.
4. **Scope Whitelist Validation:** Checks target syntax, filters non-routable IP ranges (private RFC 1918, loopback and link-local ranges), and matches against active program profiles.

### 3.2 Creación del Target (Target Definition & Scope Ingestion)

1. **Scope CSV Ingestion:** Ingests platform scope exports using `scripts/parse_h1_scope.py` to generate `program_profile.json`.
2. **Attack Surface Classification:** Identifies surface patterns (`WEB_DOMAIN`, `API_ENDPOINT`, `WILDCARD`, `CIDR_RANGE`).
3. **Program Tier Assignment:** Assigns bounty multipliers (`Tier 1`: 1.0, `Tier 2`: 0.7, `Tier 3`: 0.45).
4. **Session Workspace Initialization:** Creates standardized, unified run directories in `<vault>/runs/<scope>_<DD-MM-YYYY_HH-MM-SS>/` (or `<vault>/runs/<target>_<DD-MM-YYYY_HH-MM-SS>/` for single targets) with clean per-target subdirectories (`targets/<target>/report.md`), and updates `<vault>/state/execution_state.md`.

### 3.3 Ejecución y Caza (Execution, Guardrails & Circuit Breakers)

1. **Execution Mode Selection:** Supports **Autonomous Agentic Mode** (`--mode agentic`, default) and **Rigid Pipeline Mode** (`--mode rigid`).
2. **State Machine Progression:** FSM controls transitions: `SCOPE_VERIFICATION` $\rightarrow$ `PASSIVE_RECON` $\rightarrow$ `ACTIVE_SCAN` $\rightarrow$ `ANALYSIS` $\rightarrow$ `HALT`.
3. **Guardrails & Circuit Breakers:**
   * **WAF Block Threshold:** Trips if HTTP 401/403/429/503 status codes exceed `30%` over a minimum sample floor of `25 responses`.
   * **Consecutive Parse Errors:** Trips on `4 consecutive errors` to avoid infinite malformed JSON loops.
   * **Execution Budgets:** Capped at `22 agent iterations`, `40 tool calls`, and `2700s wall-clock time` per session.
   * **Stall Detector:** Ends the hunt phase if `4 consecutive turns` yield no new assets or findings.
4. **Adaptive Stealth Evasion:** Enables rate halving, proxy rotation (`http://localhost:8080`), and `curl-impersonate` Chrome124 JA3 TLS fingerprinting upon initial WAF pressure.
5. **RAG Methodology & Threat Intel Ingestion:** Enriches findings during `ANALYSIS` using the 51 curated Markdown guides from `Awesome-Red-Teaming` and `mthcht-awesome-lists`.

---

## 4. Red-Team Tooling Registry

The framework integrates 20 external command-line binaries plus out-of-band callback services, managed through safe argument wrappers (`ToolSpec`):

| Tool Suite | Binaries | Operational Scope |
| :--- | :--- | :--- |
| **Asset Reconnaissance** | `subfinder`, `amass`, `dnsx`, `httpx`, `naabu`, `katana`, `gau`, `tlsx` | Passive DNS enumeration, live host discovery, port scanning, web crawling, historical archive extraction, and TLS certificate inspection. |
| **Vulnerability Scanning** | `nuclei`, `ffuf`, `nmap`, `whatweb`, `nikto`, `wafw00f`, `wpscan`, `trivy` | YAML template execution, directory/route fuzzing, service fingerprinting, web stack identification, WAF detection, WordPress auditing, and dependency-CVE scanning of exposed manifests/lockfiles/SBOMs (`trivy`). |
| **Targeted Probing & Exploit**| `curl` / `curl-impersonate`, `dalfox`, `sqlmap`, `crlfuzz`, `interactsh` | Raw HTTP probes with browser TLS JA3 impersonation (`chrome124`), reflected XSS validation, SQL injection verification, CRLF testing, and OOB callback handling. |

---

## 5. Multi-Provider LLM Inference Hierarchy

Inference operations are executed through an asynchronous fallback router:

| Priority | Provider Name | Base URL Endpoint | Default Model ID | Context Window | Operational Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary (1)** | **DeepInfra** | `https://api.deepinfra.com/v1/openai` | `deepseek-ai/DeepSeek-V4.1-Flash` | 128k Tokens | Tool Selection & Report Generation |
| **Fallback (2)**| **Together AI** | `https://api.together.xyz/v1` | `Qwen/Qwen2.5-72B-Instruct` | 128k Tokens | Cloud Redundancy |
| **Fallback (3)**| **Local Ollama**| `http://localhost:11434` | `Qwen/Qwen2.5-72B-Instruct` | 32k Tokens | Offline Contingency |

---

## 6. Project Directory Structure

```text
Agent Bug Bounty/
├── .env                              # Credentials, API keys & environment parameters
├── .gitignore                        # Git exclusion rules
├── README.md                         # Main technical documentation
├── requirements.txt                  # Python dependencies
├── cve-mcp-server/                   # Embedded CVE Model Context Protocol server (27 threat intel APIs)
├── hexstrike-ai/                     # Embedded HexStrike AI MCP automation platform
├── targets/                          # Program scope CSV exports (e.g., <program>.csv)
├── logs/                             # Execution logs and process PID files (agent_daemon.log, agent.pid)
├── docs/                             # TECHNICAL DOCUMENTATION
│   ├── QUICK_CONTROLS_AND_STEPS.md   # Practical Daily Workflow, Guardrails & Cheatsheet
│   └── SYSTEM_DOCUMENTATION.md       # Consolidated Technical & Operational Master Guide
├── scripts/                          # OPERATIONAL & AUTOMATION SCRIPTS
│   ├── fetch_h1_scope.py             # HackerOne Dynamic Read-Only Scope Fetcher (API)
│   ├── parse_h1_scope.py             # Local Scope CSV parser to program_profile.json
│   ├── start_agent.sh                # Daemon launch script with lockfile cleanup
│   ├── stop_agent_emergency.sh       # Emergency halt script (kills processes & creates lockfile)
│   ├── status_agent.sh               # Live process and vault telemetry monitor
│   ├── cloud_setup.sh                # 1-click cloud VPS system setup script
│   └── install_toolchain.sh          # Red-team toolchain installer script
└── src/                              # CORE PYTHON ENGINE SOURCE CODE
    ├── __init__.py                   # Package initializer
    ├── config.py                     # Centralized environment loader & configuration class
    ├── fsm_engine.py                 # FSM Engine v2 Core Orchestrator
    ├── detectors.py                  # Response-signal vulnerability detectors (finding candidates)
    ├── mcp_manager.py                # MCP client manager (PocMap, CVE MCP, Webhook.site, Vault RAG)
    ├── sanitizer.py                  # Context Sanitizer Middleware (ANSI filter & token capping)
    └── api_checker.py                # Health verification script
```

### 6.1 Decoupled Obsidian Vault Layout (`OBSIDIAN_VAULT_PATH`)
Default location: `AABB VAULT`
* `state/`: Real-time execution dashboard (`execution_state.md`), active scope profile (`program_profile.json`), circuit breaker logs (`circuit_breakers.md`), and halt lockfile (`.fsm_circuit_breaker.lock`).
* `raw/`: Historical terminal dumps and archived telemetry.
* `runs/`: Structured run outputs with unified directory hierarchies:
  * **Scope Batch Execution (`runs/<scope>_<DD-MM-YYYY_HH-MM-SS>/`):**
    * `SUMMARY.md` / `main.md`: Master executive assessment report consolidating overall scope surface metrics and providing an actionable, personalized target recommendation based on heuristic attack-surface scoring.
    * `summary.json`: Aggregated machine-readable scope telemetry.
    * `targets/<target>/`: Clean, isolated per-target workspace:
      * `report.md`: Technical markdown security assessment for the target.
      * `run.jsonl`: Audit and event telemetry log.
      * `findings.json`: Machine-readable vulnerability list (omitted if zero findings).
      * `evidence/`: HTTP requests, responses, and PoC artifacts (omitted if zero findings).
  * **Single-Target Execution (`runs/<target>_<DD-MM-YYYY_HH-MM-SS>/`):**
    * `report.md`: Standalone security assessment report.
    * `run.jsonl`: Event audit log.
    * `findings.json`: Structured findings list.
* `methodologies/`: Curated intelligence corpus comprising 51 Markdown documents:
  - `Awesome-Red-Teaming`: 41 curated web, API, reconnaissance, fuzzing, and service exploitation guides.
  - `mthcht-awesome-lists`: 10 cloud ASN mappings, IAM privilege escalation models, secret detection regexes, and WAF evasion datasets.

---

## 7. Installation & Quickstart Playbook

### Step 1: Configure Environment Credentials
Populate `.env` (project root) with required API keys and filesystem paths:

```bash
# LLM Providers
DEEPINFRA_API_KEY="your_deepinfra_key_here"
TOGETHER_API_KEY="your_together_key_here"

# Security Intelligence APIs
SHODAN_API_KEY="your_shodan_key_here"
VIRUSTOTAL_API_KEY="your_virustotal_key_here"
NVD_API_KEY="your_nvd_key_here"
GITHUB_TOKEN="ghp_your_github_token_here"

# HackerOne API (Read-Only Dynamic Scope)
HACKERONE_API_IDENTIFIER="your_identifier_here"
HACKERONE_API_TOKEN="your_token_here"
HACKERONE_TARGET_PROGRAM="<program>"

# Vault & Proxy Configuration
OBSIDIAN_VAULT_PATH="AABB VAULT"
PROXY_ROTATION_URL="http://localhost:8080"
```

### Step 2: Validate Environment & Pre-flight Verifications
Execute connectivity checks and toolchain validation:

```bash
cd "Agent Bug Bounty"

# 1. Verify LLM and threat intelligence API connectivity
python3 src/api_checker.py

# 2. Run FSM Engine toolchain and vault initialization check
python3 src/fsm_engine.py --init-check
```

### Step 3: Ingest Program Scope
Ingest targets dynamically via HackerOne API or parse existing CSV exports:

```bash
# Option A: Fetch Dynamic Real-Time Scope via HackerOne API (Read-Only)
python3 scripts/fetch_h1_scope.py --program <program>

# Option B: Parse Local Platform Scope CSV Export
python3 scripts/parse_h1_scope.py -i targets/<program>.csv -o "<vault>/state/program_profile.json"
```

### Step 4: Launch Security Assessment Runs

```bash
# Dynamic Scope Fetch-and-Scan via HackerOne API (any program handle)
python3 -m src.fsm_engine --h1 <program-handle> --mode agentic

# Full-Scope Batch from a local CSV (any company). Parallelism is opt-in:
python3 -m src.fsm_engine --csv targets/<scope>.csv --csv-filter in_scope --concurrency 3
#   --resume re-runs only pending targets of a batch named with --name
#   central report lands at runs/<scope>_<ts>/SUMMARY.md (leads with §1A All Findings)

# Single Target — verified against a chosen scope profile (per company)
python3 src/fsm_engine.py target.com --scope <program-handle> --mode agentic --name session_01
#   or point at an explicit profile:  --profile state/profiles/<label>.json

# Rigid Pipeline Mode (Deterministic fixed toolchain, zero LLM scan turns)
python3 src/fsm_engine.py target.com --mode rigid --name session_01

# Launch Background Automation Daemon
bash scripts/start_agent.sh

# Monitor Live Execution Telemetry
bash scripts/status_agent.sh

# Emergency Stop
bash scripts/stop_agent_emergency.sh
```

---

## 8. Documentation Index

For detailed architectural diagrams, tool argument schemas, circuit breaker thresholds, and operational runbooks:

* ⚡ **Quick Controls & Recommended Steps:** Essential operational safeguards, 5-step execution workflow, and one-line command cheatsheet.
* 📖 **Master System Documentation:** Architectural specifications, state transition mechanics, the detection layer & probe sweep, tool argument matrix, model fallback, bounty/scoring, and path mappings.
