import { useState } from "react";

const TAG_COLORS = { MSFT: "#38bdf8", AWS: "#fb923c", GCP: "#34d399" };

const NODES = [
  {
    id: "tsmc", tier: 0,
    label: "TSMC + SK Hynix", sublabel: "Actual Silicon Manufacturers",
    color: "#fb923c", bg: "rgba(251,146,60,0.1)", border: "rgba(251,146,60,0.4)",
    cost: "Manufactures chip components for Nvidia",
    arrow: "Delivers finished H100 chips at ~$3,320 all-in manufacturing cost",
    marginSummary: null,
    margins: [],
    facts: [
      "TSMC (Taiwan) fabricates the silicon die on advanced process nodes — Nvidia owns no fabs",
      "SK Hynix / Samsung supply HBM3e memory stacked directly on the chip",
      "CoWoS advanced packaging bonds memory to die — was the primary supply bottleneck through 2024",
      "Total manufacturing cost per H100: ~$3,320 across all components",
    ],
    subtrees: [],
  },
  {
    id: "nvidia", tier: 1,
    label: "NVIDIA", sublabel: "Fabless Chip Designer — does NOT manufacture",
    color: "#76b900", bg: "rgba(118,185,0,0.1)", border: "rgba(118,185,0,0.4)",
    cost: "Sells chips at ~88% per-unit gross margin",
    arrow: "Sells H100 GPUs at $25K–$40K each (~8–10x manufacturing cost)",
    marginSummary: "Gross margin ~72–75% (company) · ~88% per chip",
    margins: [
      { label: "Gross margin (per chip)", value: "~88%", type: "gross", source: "Est.", note: "H100: $3,320 cost → $28K sale price.", declining: false },
      { label: "Gross margin (company-wide)", value: "~72–75%", type: "gross", source: "SEC filing", note: "After R&D amortisation, CUDA ecosystem investment, and sales costs.", declining: false },
    ],
    facts: [
      "Designs chips entirely but outsources all fabrication to TSMC",
      "Manufacturing cost per H100: ~$3,320 → sale price: ~$28,000 → ~88% per-chip gross margin",
      "Company-level gross margin: ~72–75% after R&D, sales, and CUDA ecosystem investment",
      "$115B data center revenue in FY2025, up 142% year-over-year",
      "CUDA lock-in is why 8–10x markup is sustainable — switching means rewriting every AI framework",
    ],
    subtrees: [],
  },
  {
    id: "hyperscalers", tier: 2,
    label: "Hyperscalers", sublabel: "Microsoft Azure · Google Cloud · AWS",
    color: "#38bdf8", bg: "rgba(56,189,248,0.08)", border: "rgba(56,189,248,0.35)",
    cost: "Rents GPU hours to model providers",
    arrow: "Charges per GPU-hour (~$3–4/hr per H100)",
    marginSummary: "MSFT Cloud gross margin ~67–69% ↓ · AWS op. margin ~35% · GCP op. margin ~18–24%",
    margins: [
      { label: "Gross margin — Microsoft Cloud", value: "~67–69%", type: "gross", tag: "MSFT", source: "Disclosed (SEC)", note: "Only hyperscaler to explicitly report cloud gross margin. Declining from 71–72% — AI infrastructure scaling compressing COGS. Covers Azure + M365 + Dynamics, not GPU compute alone.", declining: true },
      { label: "Gross margin — AWS", value: "Not disclosed", type: "gross", tag: "AWS", source: "N/A", note: "Amazon does not break out gross margin for AWS. Only operating margin is reported.", declining: false, na: true },
      { label: "Gross margin — Google Cloud", value: "Not disclosed", type: "gross", tag: "GCP", source: "N/A", note: "Alphabet does not disclose gross margin for Google Cloud. Only operating margin is reported.", declining: false, na: true },
      { label: "Operating margin — AWS", value: "~35%", type: "operating", tag: "AWS", source: "SEC filing", note: "Cloud segment only. Down from 37% in 2024 as AI capex accelerates.", declining: true },
      { label: "Operating margin — Google Cloud", value: "~18–24%", type: "operating", tag: "GCP", source: "SEC filing", note: "Cloud segment only. Was negative as recently as 2022. Q3 2025: 23.7%.", declining: false },
      { label: "Operating margin — Azure", value: "~40–43%", type: "operating", tag: "MSFT", source: "SEC filing", note: "Intelligent Cloud segment. Highest of the three.", declining: false },
    ],
    facts: [
      "Buy thousands of GPUs and build the physical data centers",
      "Absorb all capex risk — Cursor never touches a single piece of hardware",
      "Rent compute by the hour: H100 ~$2.85–$3.90/hr (dropped ~44% in mid-2025)",
      "GPUs are ~60–70% of total data center build cost for AI-optimised facilities",
    ],
    subtrees: [
      {
        id: "hw-cost", label: "Hardware Cost Breakdown", icon: "🖥", color: "#38bdf8", asymmetry: false,
        items: [
          { label: "8 x H100 GPUs", value: "$200K–$320K", note: "The dominant cost — chips alone" },
          { label: "Server chassis, CPUs, RAM, NVLink", value: "+$30K–$80K", note: "Interconnects, motherboards, storage around the GPUs" },
          { label: "Full server (all-in)", value: "$230K–$400K", note: "One-time capex, depreciated over 4–5 years on balance sheet" },
          { label: "Nature of cost", value: "SUNK", note: "Paid upfront. Server costs money to run whether idle or fully utilised." },
        ],
      },
      {
        id: "ops-cost", label: "Annual Operating Cost Breakdown", icon: "⚡", color: "#f59e0b", asymmetry: true,
        items: [
          { label: "Electricity (power)", value: "$50K–$80K/yr", note: "8-GPU server draws 10–14 kW continuously at commercial rates" },
          { label: "Cooling", value: "$20K–$40K/yr", note: "AI servers run extremely hot; liquid cooling adds 30–50% on top of IT power draw" },
          { label: "Physical space & networking", value: "$30K–$60K/yr", note: "Rack space, high-speed InfiniBand/Ethernet between servers" },
          { label: "Staff & maintenance", value: "$50K–$70K/yr", note: "Engineers to manage, replace hardware, handle failures" },
          { label: "Total operating cost", value: "$150K–$250K/yr", note: "Ongoing every year, regardless of utilisation" },
        ],
      },
      {
        id: "custom-chips", label: "Custom Chips to Escape Nvidia", icon: "🔧", color: "#a78bfa", asymmetry: false,
        items: [
          { label: "Google TPU v5", value: "In production", note: "Most mature custom chip program. Powers Gemini training and inference internally." },
          { label: "Amazon Trainium 2", value: "In production", note: "Purpose-built for ML training. Used by Anthropic under the AWS partnership." },
          { label: "Microsoft Maia 100", value: "Deployed 2024", note: "Powers some OpenAI inference on Azure internally." },
          { label: "Meta MTIA v2", value: "In deployment", note: "Used for recommendation models and Llama inference." },
          { label: "Timeline reality", value: "10+ yr gap", note: "None fully replaces Nvidia at frontier scale yet. CUDA ecosystem gap is at least a decade wide." },
        ],
      },
    ],
  },
  {
    id: "models", tier: 3,
    label: "Model Providers", sublabel: "OpenAI · Anthropic · Google",
    color: "#a78bfa", bg: "rgba(167,139,250,0.08)", border: "rgba(167,139,250,0.35)",
    cost: "Charges per million tokens consumed",
    arrow: "Bills per million tokens (~$0.40–$15 depending on model tier)",
    marginSummary: "OpenAI gross margin ~33% ↓ (confirmed 2025) · Anthropic: not disclosed",
    margins: [
      { label: "Gross margin — OpenAI (all-in)", value: "~33%", type: "gross", source: "Reported", note: "Confirmed by OpenAI. Fell from 40% in 2024 as inference costs quadrupled. ChatGPT flat-rate subscriptions drag down the all-in margin — the API-only business is likely 50–75% gross margin.", declining: true },
      { label: "Gross margin — Anthropic", value: "Not disclosed", type: "gross", source: "N/A", note: "Not publicly reported. Likely similar to or slightly better than OpenAI given heavier enterprise mix (fewer flat-rate consumer plans).", declining: false, na: true },
      { label: "Gross margin — Google (AI models)", value: "Not disclosed", type: "gross", source: "N/A", note: "Folded into Google Services segment. Not broken out. Google's own TPU infrastructure gives it a structural cost advantage over OpenAI/Anthropic.", declining: false, na: true },
    ],
    facts: [
      "Revenue comes from three sources: consumer subscriptions (ChatGPT Plus/Pro), enterprise contracts, and direct API usage",
      "Enterprise is large and growing — Anthropic: ~80% enterprise; OpenAI: ~40%+ enterprise, trending toward parity with consumer",
      "Anthropic: 1,000+ customers spending $1M+/year; 8 of Fortune 10 are Claude customers",
      "OpenAI inference costs: $8.4B in 2025, rising to $14.1B projected in 2026 — recorded as COGS",
      "Compute is rented from hyperscalers (OpenAI from Microsoft Azure; Anthropic from AWS + Google Cloud)",
      "Training costs sit in R&D, not COGS — but they are enormous: OpenAI projects $32B in training spend in 2026 alone",
      "Both companies are deeply unprofitable at the operating level despite strong gross revenue growth",
    ],
    subtrees: [
      {
        id: "model-costs", label: "Model Provider Cost Breakdown (OpenAI est.)", icon: "💸", color: "#a78bfa", asymmetry: false,
        items: [
          { label: "Inference compute (COGS)", value: "$8.4B (2025)", note: "Rented GPU time from Microsoft Azure. Goes directly into COGS, compressing gross margin. Quadrupled in 2025 alone." },
          { label: "Model training (R&D)", value: "$32B (2026E)", note: "Recorded as R&D expense, not COGS. Enormous and growing — not in the gross margin calculation but destroys operating margin." },
          { label: "Staff compensation", value: "~$1.2B+", note: "Engineering, research, safety teams. Not in COGS." },
          { label: "Sales & marketing", value: "~$2.2B+", note: "Enterprise sales motion, partnerships, cloud reseller fees. Not in COGS." },
          { label: "Gross margin (all-in)", value: "~33%", note: "Revenue minus inference COGS only. Everything else hits below the gross line." },
          { label: "Operating margin", value: "Deeply negative", note: "OpenAI projects $14B+ in total losses in 2026. Positive operating cash flow not expected until ~2030." },
        ],
      },
      {
        id: "model-revenue", label: "Revenue Mix — Who Is Paying Them", icon: "📊", color: "#34d399", asymmetry: false,
        items: [
          { label: "Consumer subscriptions", value: "~60% (OpenAI)", note: "ChatGPT Plus ($20/mo), Pro ($200/mo). High volume, flat-rate — these are the plans destroying gross margin because heavy users consume far more than they pay." },
          { label: "Enterprise contracts", value: "~40%+ (OpenAI)", note: "ChatGPT Enterprise ($60/seat/mo+), custom deals. Higher margin, more predictable. Trending toward 50%+ of OpenAI revenue." },
          { label: "Direct API usage", value: "~80% (Anthropic)", note: "Anthropic is overwhelmingly B2B/API-first. Pay-per-token pricing scales with usage. Cursor is one of Anthropic's largest API customers." },
          { label: "Cloud reseller deals", value: "Significant", note: "Anthropic counts AWS and Google Cloud reseller revenue on a gross basis — total end-customer spend. This inflates top-line but is a real revenue source." },
          { label: "Cursor's position", value: "API customer", note: "Cursor is a direct API customer of OpenAI, Anthropic, and Google. It sits on the demand side of these revenue lines — not the supply side." },
        ],
      },
    ],
  },
  {
    id: "cursor", tier: 4,
    label: "Cursor", sublabel: "AI Application Layer · Anysphere",
    color: "#f59e0b", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.35)",
    cost: "Squeezed from both sides — committed volume costs upstream, flat-rate exposure downstream",
    arrow: "Charges $20/mo (Pro) · $40/mo (Business) · $200/mo (Ultra)",
    marginSummary: "Gross margin est. ~45–65%? (wide range — committed contracts make this hard to pin) ↓",
    margins: [
      { label: "Gross margin (est.)", value: "~45–65%?", type: "gross", source: "Est. — uncertain", note: "Not disclosed and harder to estimate than it looks. Variable cost math ($700–800M spend vs $2B ARR) implies ~60–65%, but committed volume contracts under priority tier pricing add a fixed cost floor paid whether usage materialises or not. That structurally compresses margin below the simple calculation. OpenAI's all-in is 33%. Cursor is likely better — no massive flat-rate consumer base — but the true range is wide and the direction uncertain.", declining: true },
    ],
    facts: [
      "NOT on simple pay-per-token pricing — has multi-year committed volume contracts with Anthropic, OpenAI, and Google",
      "Must pre-commit to a minimum token throughput and pay regardless of actual usage — idle capacity is a real cost",
      "Anthropic's priority tier structure introduced in mid-2025 forced this: no commitment = degraded service = product quality hits",
      "Locked in for contract duration regardless of how Cursor performs commercially",
      "~$700–800M estimated annual inference spend at $2B ARR — but this floor doesn't scale down in a downturn",
      "Every agentic loop = many chained API calls = actual usage can spike far above committed minimums",
      "Flat $20/mo Pro plan = $20 in credits at API pricing (since June 2025 overhaul) — 225 Claude Sonnet requests, far less with agentic workflows",
      "Heavy agentic users cost Cursor $500–1,400+/month: one user reported $350 in overages in a single week; a team of 5 spent $4,600 in 6 weeks",
      "A single agentic request with large repo context (350k input + 20k output tokens) costs ~$1.35 on Sonnet — vs $0.04 under the legacy model (34x increase)",
      "Users who blow past $20 now pay overages directly or upgrade to Pro+ ($60) or Ultra ($200) — partially shifting cost back to user post June 2025",
      "But users who stay within $20/mo and use it heavily are still served at or near cost — light users subsidise them",
    ],
    subtrees: [],
  },
  {
    id: "developer", tier: 5,
    label: "Developer", sublabel: "The end user",
    color: "#34d399", bg: "rgba(52,211,153,0.08)", border: "rgba(52,211,153,0.35)",
    cost: "Pays flat subscription — usage-agnostic",
    arrow: null,
    marginSummary: null,
    margins: [],
    facts: [
      "Pays flat monthly fee regardless of how much compute they consume",
      "Pro plan: $20/mo — a power user running agent loops all day can cost Cursor $50–100+ that month",
      "Light users subsidise heavy users under flat pricing",
      "Enterprise: custom contracts with seat minimums and usage caps",
    ],
    subtrees: [],
  },
];

const MARKUP = [
  { from: "TSMC / SK Hynix", to: "Nvidia", fc: "#fb923c", tc: "#76b900", margin: "~8–10x", note: "Nvidia pays ~$3,320 to manufacture each H100 and sells it for $25K–$40K. Justified by CUDA lock-in and constrained TSMC supply." },
  { from: "Nvidia", to: "Hyperscaler", fc: "#76b900", tc: "#38bdf8", margin: "Passed through", note: "Hyperscalers pay Nvidia's full price. They mark up via rental rates to recover capex over 4–5 years plus ongoing opex." },
  { from: "Hyperscaler", to: "Model Provider", fc: "#38bdf8", tc: "#a78bfa", margin: "Variable", note: "Model providers rent GPU-hours with no capex. Mark up for training amortisation and inference engineering. OpenAI rents from Microsoft Azure; Anthropic from AWS and Google Cloud." },
  { from: "Model Provider", to: "Cursor", fc: "#a78bfa", tc: "#f59e0b", margin: "Committed vol.", note: "Cursor pre-commits to minimum token volumes under multi-year contracts. Pays regardless of actual usage. Anthropic's priority tier pricing locks this in — no commitment means degraded service." },
  { from: "Cursor", to: "Developer", fc: "#f59e0b", tc: "#34d399", margin: "Flat rate risk", note: "Flat fee regardless of usage. A developer running parallel agents on $20/mo may cost Cursor $50–100 that month." },
];

export default function App() {
  const [active, setActive] = useState(null);
  const [openSubs, setOpenSubs] = useState({});
  const [openMargins, setOpenMargins] = useState({});

  const toggleSub = (id) => setOpenSubs(p => ({ ...p, [id]: !p[id] }));
  const toggleMargin = (id) => setOpenMargins(p => ({ ...p, [id]: !p[id] }));

  const renderSubtree = (sub) => {
    const isOpen = !!openSubs[sub.id];
    const items = sub.items || [];
    return (
      <div key={sub.id} style={{ marginTop: 8 }}>
        <div onClick={(e) => { e.stopPropagation(); toggleSub(sub.id); }}
          style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "6px 10px", borderRadius: 6, background: isOpen ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", userSelect: "none" }}>
          <span style={{ fontSize: 13 }}>{sub.icon}</span>
          <span style={{ fontSize: 11.5, color: sub.color, fontWeight: 600, flex: 1 }}>{sub.label}</span>
          <span style={{ fontSize: 10, color: "#4d5561" }}>{isOpen ? "▲" : "▼"}</span>
        </div>
        {isOpen && (
          <div style={{ marginTop: 4, marginLeft: 16, borderLeft: `2px solid ${sub.color}30`, paddingLeft: 14 }}>
            {sub.asymmetry && (
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.22)", borderRadius: 6, padding: "9px 13px", marginBottom: 10, marginTop: 6, fontSize: 11.5, color: "#fca5a5", lineHeight: 1.7 }}>
                <strong style={{ color: "#ef4444" }}>Key asymmetry:</strong> Hardware is a one-time sunk cost — paid whether the server runs or sits idle. Operating cost runs every year on top. A server earning $3.50/hr per GPU must run near-continuously to recover cost within 3 years. Idle GPUs are pure loss.
              </div>
            )}
            {items.map((item, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "170px 110px 1fr", gap: 10, padding: "7px 0", borderBottom: i < items.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", alignItems: "start" }}>
                <div style={{ fontSize: 11.5, color: "#c9d1d9", fontWeight: 500 }}>{item.label}</div>
                <div style={{ fontSize: 11, color: sub.color, fontWeight: 700, background: sub.color + "15", border: `1px solid ${sub.color}30`, borderRadius: 4, padding: "2px 8px", textAlign: "center" }}>{item.value}</div>
                <div style={{ fontSize: 11, color: "#8b949e", lineHeight: 1.6 }}>{item.note}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderMarginPanel = (node) => {
    const margins = node.margins || [];
    if (margins.length === 0 || !node.marginSummary) return null;
    const isOpen = !!openMargins[node.id];

    return (
      <div style={{ marginBottom: 14, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 7, overflow: "hidden" }}>
        {/* Collapsible header with summary */}
        <div onClick={(e) => { e.stopPropagation(); toggleMargin(node.id); }}
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", cursor: "pointer", userSelect: "none", borderBottom: isOpen ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: 9, color: "#6e7681", letterSpacing: "0.1em", flexShrink: 0 }}>MARGIN DATA</span>
            <span style={{ fontSize: 11, color: "#c9d1d9", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{node.marginSummary}</span>
          </div>
          <span style={{ fontSize: 10, color: "#4d5561", flexShrink: 0, marginLeft: 8 }}>{isOpen ? "▲" : "▼ expand"}</span>
        </div>

        {/* Expanded rows */}
        {isOpen && margins.map((m, i) => {
          const tagColor = m.tag ? (TAG_COLORS[m.tag] || "#8b949e") : null;
          return (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, padding: "9px 12px", borderBottom: i < margins.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", alignItems: "start" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3, flexWrap: "wrap" }}>
                  {tagColor && <span style={{ fontSize: 9, fontWeight: 700, color: tagColor, background: tagColor + "20", borderRadius: 3, padding: "1px 5px" }}>{m.tag}</span>}
                  <span style={{ fontSize: 11, color: "#c9d1d9", fontWeight: 500 }}>{m.label}</span>
                  <span style={{ fontSize: 9, color: "#4d5561", background: "rgba(255,255,255,0.04)", borderRadius: 3, padding: "1px 5px" }}>{m.type === "gross" ? "GROSS" : "OPERATING"}</span>
                </div>
                <div style={{ fontSize: 11, color: "#6e7681", lineHeight: 1.55 }}>{m.note}</div>
                {m.declining && !m.na && <div style={{ fontSize: 10, color: "#f87171", marginTop: 3 }}>↓ Declining — compute scaling is compressing margins</div>}
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                {m.na
                  ? <span style={{ fontSize: 11, color: "#4d5561", fontStyle: "italic" }}>—</span>
                  : <span style={{ fontSize: 12, fontWeight: 700, color: m.declining ? "#f87171" : node.color, background: m.declining ? "rgba(248,113,113,0.1)" : node.color + "15", border: `1px solid ${m.declining ? "rgba(248,113,113,0.3)" : node.color + "30"}`, borderRadius: 4, padding: "2px 10px" }}>{m.value}</span>
                }
                <div style={{ fontSize: 9, color: "#4d5561", marginTop: 3 }}>{m.source}</div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div style={{ background: "#080c14", minHeight: "100vh", fontFamily: "'IBM Plex Mono','Courier New',monospace", color: "#c9d1d9", padding: "32px 24px", maxWidth: 980, margin: "0 auto" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=IBM+Plex+Sans:wght@300;400;600&display=swap'); .nc{cursor:pointer;transition:transform 0.15s;} .nc:hover{transform:translateX(3px);}`}</style>

      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f59e0b", boxShadow: "0 0 8px #f59e0b" }} />
          <span style={{ fontSize: 11, letterSpacing: "0.15em", color: "#f59e0b", fontWeight: 600 }}>COST CHAIN ANALYSIS</span>
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, color: "#f0f6fc", fontFamily: "'IBM Plex Sans',sans-serif", letterSpacing: "-0.02em" }}>Who Pays for Cursor's Inference?</h1>
        <p style={{ margin: "6px 0 0", color: "#6e7681", fontSize: 12 }}>6 layers from silicon to developer · Click nodes to expand · Margin rows collapsible with summary</p>
      </div>

      {/* Intro / orientation for standalone viewers */}
      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "18px 20px", marginBottom: 14 }}>
        <div style={{ fontSize: 10, color: "#6e7681", letterSpacing: "0.12em", marginBottom: 12 }}>WHAT YOU'RE LOOKING AT</div>

        <div style={{ fontSize: 12.5, color: "#c9d1d9", lineHeight: 1.75, marginBottom: 14 }}>
          In April 2026, SpaceX was reported to be exploring an acquisition of Cursor — the AI coding assistant — at a <strong style={{ color: "#f0f6fc" }}>$60B valuation</strong>. A standard DCF lands closer to $35B. This chart traces every layer of cost between a developer paying $20/month for Cursor and the physical silicon that makes it work, to show where that valuation gap actually has to come from.
        </div>

        <div style={{ fontSize: 12.5, color: "#c9d1d9", lineHeight: 1.75, marginBottom: 14 }}>
          Cursor doesn't train its own models and owns no hardware. It sits at the bottom of a 6-layer chain, paying token fees upstream while charging flat subscriptions downstream. Follow the money from the developer all the way up to TSMC and something uncomfortable becomes visible: <strong style={{ color: "#f0f6fc" }}>the AI boom is minting one reliable winner and a lot of hopeful bettors</strong>. Value accumulates at the infrastructure chokepoint — specifically where software lock-in (CUDA) meets supply constraint (TSMC packaging). Everyone downstream is either unprofitable, barely profitable, or betting on future scale to retroactively justify current burn.
        </div>

        <div style={{ fontSize: 12.5, color: "#c9d1d9", lineHeight: 1.75, marginBottom: 16 }}>
          The $60B price isn't really a bet on Cursor. It's a bet that the AI <em>application</em> layer eventually captures more value than it does today. Whether that bet pays off is the single most important financial question in technology right now — and nobody knows the answer, including the people paying $60B to find out.
        </div>

        <div style={{ paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 20, flexWrap: "wrap", fontSize: 11, color: "#8b949e" }}>
          <div><span style={{ color: "#f59e0b", fontWeight: 600 }}>▸</span> Click any node to expand facts, margins, sub-breakdowns</div>
          <div><span style={{ color: "#f59e0b", fontWeight: 600 }}>▸</span> Layers 2 and 3 have nested cost and revenue sub-trees</div>
          <div><span style={{ color: "#f59e0b", fontWeight: 600 }}>▸</span> Structural risk analysis at the bottom</div>
        </div>
      </div>

      <div style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 8, padding: "11px 16px", marginBottom: 22, fontSize: 12, color: "#d1a827", lineHeight: 1.7 }}>
        <strong style={{ color: "#f59e0b" }}>The core problem:</strong> Cursor sits at the bottom of a 5-layer cost chain it doesn't control. A cost reduction at Layer 0 takes months or years to reach Layer 4. Each layer decides independently when and how much to pass savings downstream.
      </div>

      {NODES.map((node, i) => {
        const isActive = active === node.id;
        const facts = node.facts || [];
        const subtrees = node.subtrees || [];
        return (
          <div key={node.id}>
            <div className="nc" onClick={() => setActive(isActive ? null : node.id)}
              style={{ background: isActive ? node.bg : "rgba(255,255,255,0.02)", border: `1px solid ${isActive ? node.border : "rgba(255,255,255,0.08)"}`, borderRadius: isActive ? "10px 10px 0 0" : 10, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, boxShadow: isActive ? `0 0 20px ${node.bg}` : "none" }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: node.bg, border: `1.5px solid ${node.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: node.color, flexShrink: 0 }}>
                {node.tier}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 15, fontWeight: 600, color: node.color, fontFamily: "'IBM Plex Sans',sans-serif" }}>{node.label}</span>
                  <span style={{ fontSize: 11, color: "#6e7681" }}>{node.sublabel}</span>
                </div>
                <div style={{ fontSize: 11, color: "#8b949e", marginTop: 3 }}>{node.cost}</div>
              </div>
              <div style={{ fontSize: 10, color: "#3d444d", flexShrink: 0 }}>{isActive ? "▲" : "▼"}</div>
            </div>

            {isActive && (
              <div style={{ background: node.bg, border: `1px solid ${node.border}`, borderTop: "none", borderRadius: "0 0 10px 10px", padding: "14px 18px 16px 66px" }}>
                {renderMarginPanel(node)}
                {facts.map((f, fi) => (
                  <div key={fi} style={{ display: "flex", gap: 10, padding: "5px 0", fontSize: 12, color: "#c9d1d9", lineHeight: 1.6, borderBottom: fi < facts.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                    <span style={{ color: node.color, flexShrink: 0 }}>→</span>
                    <span>{f}</span>
                  </div>
                ))}
                {subtrees.length > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 10, color: "#4d5561", letterSpacing: "0.1em", marginBottom: 8 }}>EXPAND FOR MORE DETAIL</div>
                    {subtrees.map(sub => renderSubtree(sub))}
                  </div>
                )}
              </div>
            )}

            {i < NODES.length - 1 && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "0 0 0 32px", margin: "2px 0" }}>
                <div style={{ width: 2, height: 7, background: "rgba(255,255,255,0.07)", marginLeft: 16 }} />
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{ width: 2, height: 5, background: "rgba(255,255,255,0.1)" }} />
                    <div style={{ width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: "7px solid rgba(255,255,255,0.18)" }} />
                  </div>
                  <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 4, padding: "3px 12px", fontSize: 10.5, color: "#8b949e" }}>{node.arrow}</div>
                </div>
                <div style={{ width: 2, height: 7, background: "rgba(255,255,255,0.07)", marginLeft: 16 }} />
              </div>
            )}
          </div>
        );
      })}

      <div style={{ marginTop: 28, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, padding: "18px" }}>
        <div style={{ fontSize: 10, color: "#6e7681", letterSpacing: "0.12em", marginBottom: 14 }}>MARKUP AT EACH LAYER</div>
        {MARKUP.map((m, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 80px 2fr", gap: 14, padding: "10px 0", borderBottom: i < MARKUP.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none", alignItems: "start" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, color: m.fc, fontWeight: 600 }}>{m.from}</span>
              <span style={{ fontSize: 10, color: "#3d444d" }}>→</span>
              <span style={{ fontSize: 12, color: m.tc, fontWeight: 600 }}>{m.to}</span>
            </div>
            <div style={{ fontSize: 11, color: "#f59e0b", fontWeight: 600, background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 4, padding: "2px 8px", textAlign: "center", whiteSpace: "nowrap" }}>{m.margin}</div>
            <div style={{ fontSize: 12, color: "#8b949e", lineHeight: 1.65 }}>{m.note}</div>
          </div>
        ))}
      </div>

      {/* Structural Risk Panel */}
      <div style={{ marginTop: 12, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, overflow: "hidden" }}>
        <div style={{ padding: "10px 18px", background: "rgba(239,68,68,0.08)", borderBottom: "1px solid rgba(239,68,68,0.2)", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 10, color: "#ef4444", letterSpacing: "0.12em", fontWeight: 600 }}>WHAT THE CHAIN DOESN'T SHOW — STRUCTURAL RISK AT LAYER 4</span>
        </div>

        {[
          {
            label: "The committed volume trap",
            tag: "COST FLOOR",
            tagColor: "#ef4444",
            body: "Our DCF modelled Cursor's inference spend as variable — revenue grows, costs grow proportionally. The reality is a partially fixed cost floor. Cursor has pre-committed to minimum token volumes across multi-year contracts with Anthropic, OpenAI, and Google. In a growth slowdown, churn spike, or competitive loss scenario, that floor doesn't move. Costs stay up even as revenue softens — exactly the opposite of what the model assumed.",
          },
          {
            label: "Supplier repricing at every renewal",
            tag: "MARGIN RISK",
            tagColor: "#f59e0b",
            body: "The DCF assumed gross margins expanding from ~62% today toward ~75% at maturity as inference costs fall industry-wide. That expansion requires Anthropic and OpenAI to pass cost reductions through to Cursor at contract renewal. But at each renewal, suppliers have perfect information about how dependent Cursor is — and the priority tier structure Anthropic introduced in 2025 was specifically a mechanism to extract more from high-volume dependents. There is no structural reason to expect savings to be shared.",
          },
          {
            label: "Double-sided squeeze with no relief valve",
            tag: "DCF IMPACT",
            tagColor: "#a78bfa",
            body: "Upstream: locked-in token commitments with suppliers who have pricing power. Downstream: $20/mo Pro plans where a single agentic session with large repo context (~350k input + 20k output tokens on Sonnet) costs ~$1.35 — meaning heavy agentic users cost $500–1,400+/month against $20 in subscription revenue. Since June 2025, Cursor moved to usage-based credit billing which partially shifts overages back to users — but users who stay within the $20 plan and use it heavily are still served at or near cost. The bear case FCF break-even in our model was 2030 — with committed cost floors and supplier repricing risk at renewal, a realistic bear case probably pushes that out further, or makes sustained margins above ~15% structurally very difficult without owning more of the inference stack.",
          },
        ].map((row, i, arr) => (
          <div key={i} style={{ padding: "14px 18px", borderBottom: i < arr.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
              <span style={{ fontSize: 12, color: "#f0f6fc", fontWeight: 600 }}>{row.label}</span>
              <span style={{ fontSize: 9, fontWeight: 700, color: row.tagColor, background: row.tagColor + "20", border: `1px solid ${row.tagColor}40`, borderRadius: 3, padding: "1px 7px", flexShrink: 0 }}>{row.tag}</span>
            </div>
            <div style={{ fontSize: 12, color: "#8b949e", lineHeight: 1.75 }}>{row.body}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 14, fontSize: 10, color: "#3d444d", textAlign: "center" }}>
        Click nodes to expand · Subtrees inside Layers 2 and 3 · Margins from SEC filings, OpenAI disclosures, Sacra, and analyst estimates · April 2026
      </div>
    </div>
  );
}
