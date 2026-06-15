import { useState, useEffect, useCallback, useRef } from "react";

// ─── Design Tokens ──────────────────────────────────────────────────────────
// Deep slate base, electric violet accent, phosphor-green status indicators
// Typography: system-ui for UI, monospace for logs/code
// Aesthetic: control room / broadcast dashboard — purposeful density, no fluff

const COLORS = {
  bg: "#0a0b0f",
  surface: "#111318",
  surfaceElevated: "#181b22",
  border: "#1e2330",
  borderHover: "#2a3145",
  accent: "#7c5cfc",
  accentHover: "#9b80ff",
  accentDim: "#7c5cfc22",
  green: "#22c55e",
  greenDim: "#22c55e18",
  amber: "#f59e0b",
  amberDim: "#f59e0b18",
  red: "#ef4444",
  redDim: "#ef444418",
  sky: "#38bdf8",
  skyDim: "#38bdf818",
  text: "#e2e8f0",
  textMuted: "#64748b",
  textFaint: "#334155",
};

// ─── Mock Data ───────────────────────────────────────────────────────────────
const MOCK_WORKFLOWS = [
  { id: "wf1", name: "Tech News → Twitter + LinkedIn", status: "ACTIVE", trigger: "RSS Feed", actions: ["Twitter/X", "LinkedIn"], runCount: 847, lastRun: "2 min ago", successRate: 98.2 },
  { id: "wf2", name: "Product Blog → All Channels", status: "ACTIVE", trigger: "RSS Feed", actions: ["Buffer", "Twitter/X", "Discord"], runCount: 324, lastRun: "15 min ago", successRate: 100 },
  { id: "wf3", name: "Industry Newsletter → WordPress", status: "PAUSED", trigger: "RSS Feed", actions: ["WordPress", "Telegram"], runCount: 156, lastRun: "3 hours ago", successRate: 94.1 },
  { id: "wf4", name: "AI Digest → Facebook + LinkedIn", status: "DRAFT", trigger: "RSS Feed", actions: ["Facebook", "LinkedIn"], runCount: 0, lastRun: "Never", successRate: 0 },
];

const MOCK_STATS = {
  articlesProcessed: 2847,
  postsPublished: 11204,
  failedAutomations: 47,
  activeWorkflows: 2,
  successRate: 98.6,
  avgPublishTime: "1.2s",
};

const MOCK_LOGS = [
  { id: "l1", level: "INFO", event: "ARTICLE_PROCESSED", message: "New article detected: 'OpenAI releases GPT-5 mini'", workflow: "Tech News → Twitter + LinkedIn", time: "2 min ago" },
  { id: "l2", level: "INFO", event: "POST_PUBLISHED", message: "Successfully published to Twitter/X — @techflow_ai", workflow: "Tech News → Twitter + LinkedIn", time: "2 min ago" },
  { id: "l3", level: "INFO", event: "POST_PUBLISHED", message: "Successfully published to LinkedIn company page", workflow: "Tech News → Twitter + LinkedIn", time: "2 min ago" },
  { id: "l4", level: "INFO", event: "AI_GENERATED", message: "Caption generated for 'The Future of Edge Computing'", workflow: "Product Blog → All Channels", time: "15 min ago" },
  { id: "l5", level: "WARN", event: "RSS_TIMEOUT", message: "RSS fetch timed out after 10s — retrying in 5 min", workflow: "Industry Newsletter → WordPress", time: "3 hours ago" },
  { id: "l6", level: "ERROR", event: "PUBLISH_FAILED", message: "Facebook API error: token expired — reconnect integration", workflow: "AI Digest → Facebook + LinkedIn", time: "1 day ago" },
  { id: "l7", level: "INFO", event: "WORKFLOW_ENABLED", message: "Workflow enabled by admin@company.com", workflow: "Tech News → Twitter + LinkedIn", time: "2 days ago" },
];

const MOCK_INTEGRATIONS = [
  { id: "i1", type: "BUFFER", name: "Buffer — Main Account", status: "CONNECTED", icon: "⬡", channels: 4 },
  { id: "i2", type: "TWITTER", name: "Twitter/X — @techflow_ai", status: "CONNECTED", icon: "𝕏", channels: 1 },
  { id: "i3", type: "LINKEDIN", name: "LinkedIn — TechFlow Inc.", status: "CONNECTED", icon: "in", channels: 1 },
  { id: "i4", type: "WORDPRESS", name: "WordPress — blog.techflow.io", status: "CONNECTED", icon: "W", channels: 1 },
  { id: "i5", type: "FACEBOOK", name: "Facebook — TechFlow Page", status: "ERROR", icon: "f", channels: 1 },
  { id: "i6", type: "TELEGRAM", name: "Telegram — @techflow_channel", status: "CONNECTED", icon: "✈", channels: 1 },
  { id: "i7", type: "DISCORD", name: "Discord — TechFlow Server", status: "CONNECTED", icon: "◉", channels: 3 },
];

const MOCK_POSTS = [
  { id: "p1", title: "OpenAI releases GPT-5 mini", platform: "Twitter/X", status: "PUBLISHED", publishedAt: "2 min ago", caption: "🚀 OpenAI just dropped GPT-5 mini — faster, cheaper, and surprisingly capable. The AI arms race continues..." },
  { id: "p2", title: "OpenAI releases GPT-5 mini", platform: "LinkedIn", status: "PUBLISHED", publishedAt: "2 min ago", caption: "OpenAI's latest release signals a shift toward efficient AI inference at scale..." },
  { id: "p3", title: "The Future of Edge Computing", platform: "Buffer → 3 channels", status: "SCHEDULED", publishedAt: "In 2 hours", caption: "Edge computing is reshaping how we think about latency..." },
  { id: "p4", title: "AI in Healthcare 2025", platform: "Facebook", status: "FAILED", publishedAt: "1 day ago", caption: "Healthcare AI is transforming patient outcomes..." },
];

const TIMESERIES_DATA = [
  { day: "Mon", articles: 42, posts: 168 },
  { day: "Tue", articles: 38, posts: 152 },
  { day: "Wed", articles: 55, posts: 220 },
  { day: "Thu", articles: 49, posts: 196 },
  { day: "Fri", articles: 61, posts: 244 },
  { day: "Sat", articles: 28, posts: 112 },
  { day: "Sun", articles: 33, posts: 132 },
];

const ALL_INTEGRATIONS_CATALOG = [
  { type: "BUFFER", name: "Buffer", icon: "⬡", desc: "Schedule and publish across all social channels", color: "#168EEA" },
  { type: "TWITTER", name: "Twitter/X", icon: "𝕏", desc: "Post tweets and threads automatically", color: "#000000" },
  { type: "LINKEDIN", name: "LinkedIn", icon: "in", desc: "Share professional content and articles", color: "#0A66C2" },
  { type: "FACEBOOK", name: "Facebook", icon: "f", desc: "Publish to pages and groups", color: "#1877F2" },
  { type: "WORDPRESS", name: "WordPress", icon: "W", desc: "Auto-publish articles to your blog", color: "#21759B" },
  { type: "TELEGRAM", name: "Telegram", icon: "✈", desc: "Send messages to channels and groups", color: "#2AABEE" },
  { type: "DISCORD", name: "Discord", icon: "◉", desc: "Post to servers and channels via webhooks", color: "#5865F2" },
  { type: "OPENAI", name: "OpenAI", icon: "◈", desc: "AI-generated captions and hashtags", color: "#10A37F" },
];

// ─── Utility Components ──────────────────────────────────────────────────────

const Badge = ({ children, variant = "default", size = "sm" }) => {
  const variants = {
    default: { bg: COLORS.surfaceElevated, color: COLORS.textMuted, border: COLORS.border },
    active: { bg: COLORS.greenDim, color: COLORS.green, border: "#22c55e33" },
    paused: { bg: COLORS.amberDim, color: COLORS.amber, border: "#f59e0b33" },
    draft: { bg: COLORS.surfaceElevated, color: COLORS.textMuted, border: COLORS.border },
    error: { bg: COLORS.redDim, color: COLORS.red, border: "#ef444433" },
    info: { bg: COLORS.skyDim, color: COLORS.sky, border: "#38bdf833" },
    accent: { bg: COLORS.accentDim, color: COLORS.accent, border: "#7c5cfc33" },
  };
  const v = variants[variant] || variants.default;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: size === "sm" ? "2px 8px" : "4px 10px",
      fontSize: size === "sm" ? 11 : 12,
      fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase",
      borderRadius: 4, border: `1px solid ${v.border}`,
      background: v.bg, color: v.color,
    }}>{children}</span>
  );
};

const StatusDot = ({ status }) => {
  const colors = { ACTIVE: COLORS.green, CONNECTED: COLORS.green, PAUSED: COLORS.amber, DRAFT: COLORS.textMuted, ERROR: COLORS.red, FAILED: COLORS.red, PUBLISHED: COLORS.green, SCHEDULED: COLORS.sky };
  return (
    <span style={{
      display: "inline-block", width: 7, height: 7, borderRadius: "50%",
      background: colors[status] || COLORS.textMuted,
      boxShadow: `0 0 6px ${colors[status] || COLORS.textMuted}88`,
    }} />
  );
};

const Button = ({ children, variant = "primary", size = "md", onClick, disabled, style = {} }) => {
  const [hovered, setHovered] = useState(false);
  const styles = {
    primary: {
      background: hovered ? COLORS.accentHover : COLORS.accent,
      color: "#fff", border: "none",
    },
    secondary: {
      background: hovered ? COLORS.surfaceElevated : "transparent",
      color: COLORS.text, border: `1px solid ${hovered ? COLORS.borderHover : COLORS.border}`,
    },
    ghost: {
      background: hovered ? COLORS.surfaceElevated : "transparent",
      color: COLORS.textMuted, border: "none",
    },
    danger: {
      background: hovered ? "#dc2626" : COLORS.redDim,
      color: COLORS.red, border: `1px solid #ef444433`,
    },
  };
  const sizes = {
    sm: { padding: "5px 12px", fontSize: 12 },
    md: { padding: "8px 16px", fontSize: 13 },
    lg: { padding: "11px 22px", fontSize: 14 },
  };
  return (
    <button
      onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...styles[variant], ...sizes[size],
        borderRadius: 6, fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "all 0.15s ease",
        display: "inline-flex", alignItems: "center", gap: 6,
        whiteSpace: "nowrap",
        ...style,
      }}
    >{children}</button>
  );
};

const Card = ({ children, style = {}, onClick }) => (
  <div
    onClick={onClick}
    style={{
      background: COLORS.surface, border: `1px solid ${COLORS.border}`,
      borderRadius: 10, padding: 20,
      cursor: onClick ? "pointer" : "default",
      transition: "border-color 0.15s ease",
      ...style,
    }}
    onMouseEnter={e => onClick && (e.currentTarget.style.borderColor = COLORS.borderHover)}
    onMouseLeave={e => onClick && (e.currentTarget.style.borderColor = COLORS.border)}
  >{children}</div>
);

function Input({ placeholder, value, onChange, type = "text", style = {} }) {
  return (
    <input
      type={type} placeholder={placeholder} value={value} onChange={onChange}
      style={{
        background: COLORS.bg, border: `1px solid ${COLORS.border}`,
        borderRadius: 6, padding: "8px 12px", color: COLORS.text,
        fontSize: 13, outline: "none", width: "100%",
        transition: "border-color 0.15s ease",
        ...style,
      }}
      onFocus={e => (e.target.style.borderColor = COLORS.accent)}
      onBlur={e => (e.target.style.borderColor = COLORS.border)} />
  );
}

const Select = ({ value, onChange, options, style = {} }) => (
  <select
    value={value} onChange={onChange}
    style={{
      background: COLORS.bg, border: `1px solid ${COLORS.border}`,
      borderRadius: 6, padding: "8px 12px", color: COLORS.text,
      fontSize: 13, outline: "none", cursor: "pointer",
      ...style,
    }}
  >
    {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
  </select>
);

const Toggle = ({ value, onChange }) => (
  <div
    onClick={() => onChange(!value)}
    style={{
      width: 40, height: 22, borderRadius: 11,
      background: value ? COLORS.accent : COLORS.border,
      cursor: "pointer", position: "relative", transition: "background 0.2s",
      flexShrink: 0,
    }}
  >
    <div style={{
      position: "absolute", top: 3,
      left: value ? 21 : 3,
      width: 16, height: 16, borderRadius: "50%",
      background: "#fff", transition: "left 0.2s",
    }} />
  </div>
);

const MiniChart = ({ data, color = COLORS.accent }) => {
  const max = Math.max(...data);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 36 }}>
      {data.map((v, i) => (
        <div key={i} style={{
          flex: 1, borderRadius: "2px 2px 0 0",
          background: `${color}${i === data.length - 1 ? "ff" : "66"}`,
          height: `${(v / max) * 100}%`,
          minHeight: 2, transition: "height 0.3s",
        }} />
      ))}
    </div>
  );
};

// ─── Layout ──────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "◈" },
  { id: "workflows", label: "Workflows", icon: "⟐" },
  { id: "integrations", label: "Integrations", icon: "⊞" },
  { id: "posts", label: "Posts", icon: "◻" },
  { id: "logs", label: "Activity Logs", icon: "≡" },
  { id: "analytics", label: "Analytics", icon: "⌇" },
  { id: "admin", label: "Admin Panel", icon: "⚙" },
];

function Sidebar({ active, onNavigate }) {
  return (
    <div style={{
      width: 220, background: COLORS.surface, borderRight: `1px solid ${COLORS.border}`,
      display: "flex", flexDirection: "column", flexShrink: 0,
      height: "100vh", position: "sticky", top: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 20px 16px", borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: `linear-gradient(135deg, ${COLORS.accent}, #a78bfa)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, color: "#fff", fontWeight: 800,
          }}>⟐</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: COLORS.text, letterSpacing: "-0.02em" }}>ContentFlow</div>
            <div style={{ fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.08em", textTransform: "uppercase" }}>Publish Engine</div>
          </div>
        </div>
      </div>

      {/* Org selector */}
      <div style={{ padding: "12px 16px", borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{
          padding: "8px 10px", borderRadius: 6, background: COLORS.bg,
          border: `1px solid ${COLORS.border}`, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text }}>TechFlow Inc.</div>
            <div style={{ fontSize: 10, color: COLORS.textMuted }}>Pro Plan</div>
          </div>
          <span style={{ color: COLORS.textMuted, fontSize: 10 }}>⌄</span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              width: "100%", padding: "9px 10px", borderRadius: 6,
              background: active === item.id ? COLORS.accentDim : "transparent",
              border: `1px solid ${active === item.id ? "#7c5cfc33" : "transparent"}`,
              color: active === item.id ? COLORS.accent : COLORS.textMuted,
              fontSize: 13, fontWeight: active === item.id ? 600 : 400,
              cursor: "pointer", textAlign: "left", marginBottom: 2,
              transition: "all 0.12s ease",
            }}
            onMouseEnter={e => active !== item.id && (e.currentTarget.style.color = COLORS.text)}
            onMouseLeave={e => active !== item.id && (e.currentTarget.style.color = COLORS.textMuted)}
          >
            <span style={{ fontSize: 15, width: 18, textAlign: "center" }}>{item.icon}</span>
            {item.label}
            {item.id === "logs" && (
              <span style={{
                marginLeft: "auto", background: COLORS.redDim, color: COLORS.red,
                fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 3,
              }}>1</span>
            )}
          </button>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: "12px 16px", borderTop: `1px solid ${COLORS.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: `linear-gradient(135deg, ${COLORS.accent}, #06b6d4)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, color: "#fff", fontWeight: 700, flexShrink: 0,
          }}>R</div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Raju Kumar</div>
            <div style={{ fontSize: 10, color: COLORS.textMuted }}>Admin</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TopBar({ title, subtitle, actions }) {
  return (
    <div style={{
      padding: "18px 28px", borderBottom: `1px solid ${COLORS.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: COLORS.surface, flexShrink: 0,
    }}>
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: COLORS.text, margin: 0, letterSpacing: "-0.02em" }}>{title}</h1>
        {subtitle && <p style={{ margin: "2px 0 0", fontSize: 12, color: COLORS.textMuted }}>{subtitle}</p>}
      </div>
      <div style={{ display: "flex", gap: 8 }}>{actions}</div>
    </div>
  );
}

// ─── Pages ───────────────────────────────────────────────────────────────────

function DashboardPage() {
  const chartData = TIMESERIES_DATA.map(d => d.posts);
  const articleData = TIMESERIES_DATA.map(d => d.articles);

  const statCards = [
    { label: "Articles Processed", value: "2,847", change: "+12%", icon: "◉", color: COLORS.sky, chartData: articleData },
    { label: "Posts Published", value: "11,204", change: "+8%", icon: "◻", color: COLORS.green, chartData: chartData },
    { label: "Active Workflows", value: "2", change: "of 4", icon: "⟐", color: COLORS.accent, chartData: [1,1,2,2,2,2,2] },
    { label: "Failed Jobs", value: "47", change: "-18%", icon: "⚠", color: COLORS.amber, chartData: [8,12,6,4,7,5,5] },
  ];

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 28, background: COLORS.bg }}>
      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        {statCards.map((s, i) => (
          <Card key={i}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 11, color: COLORS.textMuted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>{s.label}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.text, letterSpacing: "-0.03em", lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: s.change.startsWith("+") ? COLORS.green : s.change.startsWith("-") ? COLORS.red : COLORS.textMuted, marginTop: 4, fontWeight: 600 }}>{s.change} vs last week</div>
              </div>
              <div style={{
                width: 36, height: 36, borderRadius: 8, fontSize: 16,
                background: `${s.color}18`, color: s.color,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>{s.icon}</div>
            </div>
            <MiniChart data={s.chartData} color={s.color} />
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        {/* Weekly activity */}
        <Card style={{ padding: 22 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Weekly Publishing Activity</div>
          <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 20 }}>Articles processed vs posts published this week</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {TIMESERIES_DATA.map((d, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 28, fontSize: 11, color: COLORS.textMuted, fontWeight: 600 }}>{d.day}</div>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ height: 5, borderRadius: 3, background: COLORS.sky, width: `${(d.articles / 65) * 100}%`, minWidth: 4, maxWidth: "40%" }} />
                    <span style={{ fontSize: 10, color: COLORS.textMuted }}>{d.articles}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ height: 5, borderRadius: 3, background: COLORS.accent, width: `${(d.posts / 250) * 100}%`, minWidth: 4, maxWidth: "100%" }} />
                    <span style={{ fontSize: 10, color: COLORS.textMuted }}>{d.posts}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 10, height: 4, borderRadius: 2, background: COLORS.sky }} />
              <span style={{ fontSize: 10, color: COLORS.textMuted }}>Articles</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 10, height: 4, borderRadius: 2, background: COLORS.accent }} />
              <span style={{ fontSize: 10, color: COLORS.textMuted }}>Posts</span>
            </div>
          </div>
        </Card>

        {/* Recent posts */}
        <Card style={{ padding: 22 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Recent Posts</div>
          <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 16 }}>Latest publishing activity</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {MOCK_POSTS.slice(0, 4).map(post => (
              <div key={post.id} style={{
                padding: "10px 12px", borderRadius: 7,
                background: COLORS.surfaceElevated, border: `1px solid ${COLORS.border}`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginRight: 8 }}>{post.title}</div>
                  <StatusDot status={post.status} />
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ fontSize: 10, color: COLORS.accent, fontWeight: 600 }}>{post.platform}</span>
                  <span style={{ color: COLORS.textFaint }}>·</span>
                  <span style={{ fontSize: 10, color: COLORS.textMuted }}>{post.publishedAt}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Active workflows */}
      <Card style={{ padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 2 }}>Active Workflows</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted }}>Live automation pipelines</div>
          </div>
          <Button variant="secondary" size="sm">View All</Button>
        </div>
        {MOCK_WORKFLOWS.filter(w => w.status === "ACTIVE").map(wf => (
          <div key={wf.id} style={{
            padding: "12px 14px", marginBottom: 8, borderRadius: 8,
            background: COLORS.surfaceElevated, border: `1px solid ${COLORS.border}`,
            display: "flex", alignItems: "center", gap: 14,
          }}>
            <StatusDot status={wf.status} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{wf.name}</div>
              <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 2 }}>Last run {wf.lastRun}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}>{wf.runCount.toLocaleString()}</div>
              <div style={{ fontSize: 10, color: COLORS.textMuted }}>total runs</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.green }}>{wf.successRate}%</div>
              <div style={{ fontSize: 10, color: COLORS.textMuted }}>success</div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function WorkflowsPage({ onNewWorkflow }) {
  const [workflows, setWorkflows] = useState(MOCK_WORKFLOWS);
  const [filter, setFilter] = useState("ALL");

  const filtered = filter === "ALL" ? workflows : workflows.filter(w => w.status === filter);

  const toggleWorkflow = (id) => {
    setWorkflows(prev => prev.map(w =>
      w.id === id ? { ...w, status: w.status === "ACTIVE" ? "PAUSED" : "ACTIVE" } : w
    ));
  };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 28, background: COLORS.bg }}>
      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, padding: 4, background: COLORS.surface, borderRadius: 8, border: `1px solid ${COLORS.border}`, width: "fit-content" }}>
        {["ALL", "ACTIVE", "PAUSED", "DRAFT"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 14px", borderRadius: 5, fontSize: 12, fontWeight: 600,
            background: filter === f ? COLORS.accent : "transparent",
            color: filter === f ? "#fff" : COLORS.textMuted,
            border: "none", cursor: "pointer",
            transition: "all 0.12s",
          }}>{f}</button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.map(wf => (
          <Card key={wf.id} style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {/* Status indicator */}
              <div style={{
                width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                background: wf.status === "ACTIVE" ? COLORS.greenDim : wf.status === "PAUSED" ? COLORS.amberDim : COLORS.surfaceElevated,
                border: `1px solid ${wf.status === "ACTIVE" ? "#22c55e33" : wf.status === "PAUSED" ? "#f59e0b33" : COLORS.border}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20,
              }}>⟐</div>

              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text }}>{wf.name}</div>
                  <Badge variant={wf.status === "ACTIVE" ? "active" : wf.status === "PAUSED" ? "paused" : "default"}>
                    {wf.status}
                  </Badge>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ fontSize: 11, color: COLORS.textMuted }}>
                    <span style={{ color: COLORS.sky }}>↯</span> {wf.trigger}
                  </div>
                  <div style={{ fontSize: 11, color: COLORS.textMuted }}>→</div>
                  {wf.actions.map((a, i) => (
                    <Badge key={i} variant="accent" size="sm">{a}</Badge>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.text }}>{wf.runCount.toLocaleString()}</div>
                  <div style={{ fontSize: 10, color: COLORS.textMuted }}>runs</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: wf.successRate > 95 ? COLORS.green : COLORS.amber }}>{wf.successRate}%</div>
                  <div style={{ fontSize: 10, color: COLORS.textMuted }}>success</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 12, color: COLORS.textMuted }}>{wf.lastRun}</div>
                  <div style={{ fontSize: 10, color: COLORS.textMuted }}>last run</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Toggle value={wf.status === "ACTIVE"} onChange={() => toggleWorkflow(wf.id)} />
                <Button variant="secondary" size="sm">Edit</Button>
                <Button variant="ghost" size="sm">▶</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Create new CTA */}
      <div
        onClick={onNewWorkflow}
        style={{
          marginTop: 12, padding: 20, borderRadius: 10,
          border: `2px dashed ${COLORS.border}`, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          color: COLORS.textMuted, fontSize: 13, fontWeight: 600,
          transition: "all 0.15s",
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = COLORS.accent; e.currentTarget.style.color = COLORS.accent; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.color = COLORS.textMuted; }}
      >
        <span style={{ fontSize: 18 }}>+</span> Create New Workflow
      </div>
    </div>
  );
}

function WorkflowBuilder({ onBack }) {
  const [step, setStep] = useState(1);
  const [workflowName, setWorkflowName] = useState("My New Workflow");
  const [rssUrl, setRssUrl] = useState("");
  const [selectedActions, setSelectedActions] = useState([]);
  const [aiCaption, setAiCaption] = useState(true);
  const [aiHashtags, setAiHashtags] = useState(true);
  const [pollInterval, setPollInterval] = useState("15");

  const PLATFORMS = [
    { id: "buffer", name: "Buffer", icon: "⬡", color: "#168EEA" },
    { id: "twitter", name: "Twitter/X", icon: "𝕏", color: "#ccc" },
    { id: "linkedin", name: "LinkedIn", icon: "in", color: "#0A66C2" },
    { id: "facebook", name: "Facebook", icon: "f", color: "#1877F2" },
    { id: "wordpress", name: "WordPress", icon: "W", color: "#21759B" },
    { id: "telegram", name: "Telegram", icon: "✈", color: "#2AABEE" },
    { id: "discord", name: "Discord", icon: "◉", color: "#5865F2" },
  ];

  const toggleAction = (id) => {
    setSelectedActions(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 28, background: COLORS.bg }}>
      {/* Step indicator */}
      <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 32 }}>
        {["Name", "Trigger", "AI Processing", "Actions", "Review"].map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            <div
              onClick={() => setStep(i + 1)}
              style={{
                display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                padding: "8px 14px", borderRadius: 8,
                background: step === i + 1 ? COLORS.accentDim : "transparent",
                border: `1px solid ${step === i + 1 ? "#7c5cfc33" : "transparent"}`,
              }}
            >
              <div style={{
                width: 24, height: 24, borderRadius: "50%",
                background: step > i + 1 ? COLORS.green : step === i + 1 ? COLORS.accent : COLORS.border,
                color: "#fff", fontSize: 11, fontWeight: 700,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {step > i + 1 ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: step === i + 1 ? COLORS.accent : COLORS.textMuted }}>{s}</span>
            </div>
            {i < 4 && <div style={{ width: 24, height: 1, background: COLORS.border }} />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <Card style={{ maxWidth: 560 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Name your workflow</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 20 }}>Give it a descriptive name so you can find it easily.</div>
          <Input
            placeholder="e.g. Tech News → Twitter + LinkedIn"
            value={workflowName}
            onChange={e => setWorkflowName(e.target.value)}
          />
          <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
            <Button onClick={() => setStep(2)} disabled={!workflowName.trim()}>Continue →</Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card style={{ maxWidth: 560 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Configure RSS Trigger</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 20 }}>ContentFlow will monitor this feed and process new articles automatically.</div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text, marginBottom: 8 }}>RSS Feed URL</div>
            <Input
              placeholder="https://example.com/feed.xml"
              value={rssUrl}
              onChange={e => setRssUrl(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text, marginBottom: 8 }}>Poll Interval</div>
            <Select
              value={pollInterval}
              onChange={e => setPollInterval(e.target.value)}
              options={[
                { value: "5", label: "Every 5 minutes" },
                { value: "15", label: "Every 15 minutes" },
                { value: "30", label: "Every 30 minutes" },
                { value: "60", label: "Every hour" },
              ]}
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ padding: "12px 14px", borderRadius: 8, background: COLORS.surfaceElevated, border: `1px solid ${COLORS.border}`, marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.textMuted, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>Extracted fields</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["Title", "URL", "Summary", "Image", "Author", "Publish Date"].map(f => (
                <Badge key={f} variant="info">{f}</Badge>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Button variant="ghost" onClick={() => setStep(1)}>← Back</Button>
            <Button onClick={() => setStep(3)} disabled={!rssUrl.trim()}>Continue →</Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card style={{ maxWidth: 560 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>AI Content Processing</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 20 }}>Let AI generate optimized captions and hashtags for each platform.</div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
            <div style={{ padding: "14px 16px", borderRadius: 8, background: COLORS.surfaceElevated, border: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 2 }}>AI-generated captions</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted }}>Platform-optimised post text using GPT-4o mini</div>
              </div>
              <Toggle value={aiCaption} onChange={setAiCaption} />
            </div>
            <div style={{ padding: "14px 16px", borderRadius: 8, background: COLORS.surfaceElevated, border: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 2 }}>Auto-hashtag generation</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted }}>Generate 3–7 relevant hashtags per article</div>
              </div>
              <Toggle value={aiHashtags} onChange={setAiHashtags} />
            </div>
          </div>

          {aiCaption && (
            <div style={{ padding: "12px 14px", borderRadius: 8, background: COLORS.accentDim, border: `1px solid #7c5cfc33`, marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: COLORS.accent, fontWeight: 600, marginBottom: 4 }}>◈ PREVIEW — AI will generate</div>
              <div style={{ fontSize: 12, color: COLORS.textMuted, fontStyle: "italic" }}>"🚀 This article about [topic] has some incredible insights. Here's what you need to know... [article URL] #tech #ai"</div>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Button variant="ghost" onClick={() => setStep(2)}>← Back</Button>
            <Button onClick={() => setStep(4)}>Continue →</Button>
          </div>
        </Card>
      )}

      {step === 4 && (
        <Card style={{ maxWidth: 660 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Select Publish Channels</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 20 }}>Choose where ContentFlow should publish each article. Select multiple platforms.</div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
            {PLATFORMS.map(p => {
              const selected = selectedActions.includes(p.id);
              const connected = MOCK_INTEGRATIONS.some(i => i.type === p.id.toUpperCase() && i.status === "CONNECTED");
              return (
                <div
                  key={p.id}
                  onClick={() => connected && toggleAction(p.id)}
                  style={{
                    padding: "14px 16px", borderRadius: 8, cursor: connected ? "pointer" : "not-allowed",
                    background: selected ? COLORS.accentDim : COLORS.surfaceElevated,
                    border: `1px solid ${selected ? "#7c5cfc55" : COLORS.border}`,
                    display: "flex", alignItems: "center", gap: 12, opacity: connected ? 1 : 0.5,
                    transition: "all 0.12s",
                  }}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                    background: `${p.color}22`, color: p.color,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, fontWeight: 800,
                  }}>{p.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{p.name}</div>
                    <div style={{ fontSize: 10, color: connected ? COLORS.green : COLORS.textMuted }}>
                      {connected ? "● Connected" : "○ Not connected"}
                    </div>
                  </div>
                  <div style={{
                    width: 18, height: 18, borderRadius: 4,
                    border: `2px solid ${selected ? COLORS.accent : COLORS.border}`,
                    background: selected ? COLORS.accent : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, color: "#fff",
                  }}>{selected && "✓"}</div>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Button variant="ghost" onClick={() => setStep(3)}>← Back</Button>
            <Button onClick={() => setStep(5)} disabled={selectedActions.length === 0}>Continue →</Button>
          </div>
        </Card>
      )}

      {step === 5 && (
        <Card style={{ maxWidth: 560 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Review & Create</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 20 }}>Confirm your workflow configuration before activating.</div>

          {[
            { label: "Workflow Name", value: workflowName },
            { label: "Trigger", value: `RSS Feed — ${rssUrl || "your-feed.com/rss"}` },
            { label: "Poll Interval", value: `Every ${pollInterval} minutes` },
            { label: "AI Caption", value: aiCaption ? "Enabled (GPT-4o mini)" : "Disabled" },
            { label: "AI Hashtags", value: aiHashtags ? "Enabled" : "Disabled" },
            { label: "Publish To", value: selectedActions.map(id => PLATFORMS.find(p => p.id === id)?.name).join(", ") },
          ].map((row, i) => (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between", padding: "10px 0",
              borderBottom: i < 5 ? `1px solid ${COLORS.border}` : "none",
            }}>
              <span style={{ fontSize: 12, color: COLORS.textMuted, fontWeight: 600 }}>{row.label}</span>
              <span style={{ fontSize: 12, color: COLORS.text, textAlign: "right", maxWidth: "60%" }}>{row.value}</span>
            </div>
          ))}

          <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
            <Button variant="ghost" onClick={() => setStep(4)}>← Back</Button>
            <Button variant="secondary" onClick={onBack}>Save as Draft</Button>
            <Button onClick={onBack}>
              ⟐ Activate Workflow
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function IntegrationsPage() {
  const [showConnect, setShowConnect] = useState(null);
  const connected = new Set(MOCK_INTEGRATIONS.map(i => i.type));

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 28, background: COLORS.bg }}>
      {/* Connected */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Connected Integrations</div>
        <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 16 }}>{MOCK_INTEGRATIONS.filter(i => i.status === "CONNECTED").length} active connections</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {MOCK_INTEGRATIONS.map(integ => (
            <Card key={integ.id} style={{ padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 10, flexShrink: 0,
                  background: COLORS.surfaceElevated, border: `1px solid ${COLORS.border}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 16, fontWeight: 700, color: COLORS.text,
                }}>{integ.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 2 }}>{integ.name}</div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <StatusDot status={integ.status} />
                    <span style={{ fontSize: 11, color: integ.status === "ERROR" ? COLORS.red : COLORS.textMuted }}>
                      {integ.status === "CONNECTED" ? "Connected" : integ.status === "ERROR" ? "Token expired — reconnect required" : integ.status}
                    </span>
                    {integ.channels > 1 && <Badge variant="default">{integ.channels} channels</Badge>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {integ.status === "ERROR" && <Button variant="danger" size="sm">Reconnect</Button>}
                  <Button variant="secondary" size="sm">Settings</Button>
                  <Button variant="ghost" size="sm">✕</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Available */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Add Integration</div>
        <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 16 }}>Connect new platforms to your publishing pipeline</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {ALL_INTEGRATIONS_CATALOG.filter(c => !connected.has(c.type)).map(cat => (
            <Card
              key={cat.type}
              onClick={() => setShowConnect(cat)}
              style={{ padding: 16, textAlign: "center", cursor: "pointer" }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 10, margin: "0 auto 10px",
                background: `${cat.color}18`, color: cat.color,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, fontWeight: 800,
              }}>{cat.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>{cat.name}</div>
              <div style={{ fontSize: 10, color: COLORS.textMuted, lineHeight: 1.4 }}>{cat.desc}</div>
              <Button variant="secondary" size="sm" style={{ marginTop: 12, width: "100%" }}>Connect</Button>
            </Card>
          ))}
        </div>
      </div>

      {/* Connect modal */}
      {showConnect && (
        <div style={{
          position: "fixed", inset: 0, background: "#000a",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
        }} onClick={() => setShowConnect(null)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: COLORS.surface, border: `1px solid ${COLORS.border}`,
            borderRadius: 14, padding: 28, width: 420,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: `${showConnect.color}18`, color: showConnect.color,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, fontWeight: 800,
              }}>{showConnect.icon}</div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.text }}>Connect {showConnect.name}</div>
                <div style={{ fontSize: 12, color: COLORS.textMuted }}>{showConnect.desc}</div>
              </div>
            </div>
            <div style={{ padding: 14, borderRadius: 8, background: COLORS.accentDim, border: `1px solid #7c5cfc33`, marginBottom: 20, fontSize: 12, color: COLORS.accent }}>
              You'll be redirected to {showConnect.name} to authorize ContentFlow. We only request the permissions needed to publish content.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <Button variant="secondary" onClick={() => setShowConnect(null)} style={{ flex: 1 }}>Cancel</Button>
              <Button onClick={() => setShowConnect(null)} style={{ flex: 1 }}>
                Connect via OAuth →
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PostsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");

  const allPosts = [
    ...MOCK_POSTS,
    { id: "p5", title: "The Rise of Edge AI", platform: "LinkedIn", status: "SCHEDULED", publishedAt: "Tomorrow 9am", caption: "Edge AI is changing everything..." },
    { id: "p6", title: "Claude 4 Benchmarks", platform: "Twitter/X", status: "PUBLISHED", publishedAt: "5 hours ago", caption: "Claude 4 just dropped some insane benchmarks..." },
  ];

  const filtered = statusFilter === "ALL" ? allPosts : allPosts.filter(p => p.status === statusFilter);

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 28, background: COLORS.bg }}>
      <div style={{ display: "flex", gap: 4, marginBottom: 20, padding: 4, background: COLORS.surface, borderRadius: 8, border: `1px solid ${COLORS.border}`, width: "fit-content" }}>
        {["ALL", "PUBLISHED", "SCHEDULED", "FAILED"].map(f => (
          <button key={f} onClick={() => setStatusFilter(f)} style={{
            padding: "6px 14px", borderRadius: 5, fontSize: 12, fontWeight: 600,
            background: statusFilter === f ? COLORS.accent : "transparent",
            color: statusFilter === f ? "#fff" : COLORS.textMuted,
            border: "none", cursor: "pointer",
          }}>{f}</button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(post => (
          <Card key={post.id} style={{ padding: 18 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 8, flexShrink: 0,
                background: post.status === "PUBLISHED" ? COLORS.greenDim : post.status === "FAILED" ? COLORS.redDim : COLORS.skyDim,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
              }}>
                {post.status === "PUBLISHED" ? "✓" : post.status === "FAILED" ? "✕" : "⟳"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}>{post.title}</div>
                  <Badge variant={post.status === "PUBLISHED" ? "active" : post.status === "FAILED" ? "error" : "info"}>
                    {post.status}
                  </Badge>
                </div>
                <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 8, lineHeight: 1.5 }}>
                  {post.caption.substring(0, 120)}{post.caption.length > 120 ? "..." : ""}
                </div>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <span style={{ fontSize: 11, color: COLORS.accent, fontWeight: 600 }}>↗ {post.platform}</span>
                  <span style={{ fontSize: 11, color: COLORS.textMuted }}>⏱ {post.publishedAt}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {post.status === "FAILED" && <Button variant="danger" size="sm">Retry</Button>}
                <Button variant="ghost" size="sm">⋯</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function LogsPage() {
  const levelColors = { INFO: COLORS.sky, WARN: COLORS.amber, ERROR: COLORS.red, DEBUG: COLORS.textMuted };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 28, background: COLORS.bg }}>
      <div style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden",
        fontFamily: "monospace",
      }}>
        {/* Terminal header */}
        <div style={{
          padding: "12px 16px", borderBottom: `1px solid ${COLORS.border}`,
          background: COLORS.surfaceElevated,
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <div style={{ display: "flex", gap: 6 }}>
            {["#ef4444", "#f59e0b", "#22c55e"].map(c => (
              <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
            ))}
          </div>
          <span style={{ fontSize: 12, color: COLORS.textMuted }}>activity.log — ContentFlow Engine</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <Button variant="ghost" size="sm">Clear</Button>
            <Button variant="ghost" size="sm">⬇ Export</Button>
          </div>
        </div>

        <div style={{ padding: "8px 0" }}>
          {MOCK_LOGS.map(log => (
            <div key={log.id} style={{
              padding: "8px 16px", fontSize: 12,
              borderLeft: `3px solid ${levelColors[log.level]}`,
              marginLeft: 0, marginBottom: 1,
              background: log.level === "ERROR" ? COLORS.redDim : "transparent",
            }}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span style={{ color: COLORS.textFaint, minWidth: 80 }}>{log.time}</span>
                <span style={{
                  color: levelColors[log.level], fontWeight: 700,
                  minWidth: 42, fontSize: 10, letterSpacing: "0.08em",
                }}>{log.level}</span>
                <span style={{ color: COLORS.accent, minWidth: 160, fontSize: 11 }}>{log.event}</span>
                <span style={{ color: COLORS.text, flex: 1 }}>{log.message}</span>
                <span style={{ color: COLORS.textMuted, fontSize: 10, whiteSpace: "nowrap" }}>{log.workflow}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AnalyticsPage() {
  const platformData = [
    { name: "Twitter/X", posts: 4240, icon: "𝕏", pct: 38 },
    { name: "LinkedIn", posts: 2810, icon: "in", pct: 25 },
    { name: "Buffer", posts: 2200, icon: "⬡", pct: 20 },
    { name: "WordPress", posts: 960, icon: "W", pct: 9 },
    { name: "Discord", posts: 560, icon: "◉", pct: 5 },
    { name: "Telegram", posts: 434, icon: "✈", pct: 3 },
  ];

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 28, background: COLORS.bg }}>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card style={{ padding: 22 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 2 }}>Publishing Volume — Last 7 Days</div>
          <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 20 }}>Total articles processed and posts published</div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {TIMESERIES_DATA.map((d, i) => (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: COLORS.textMuted, fontWeight: 600 }}>{d.day}</span>
                  <span style={{ fontSize: 12, color: COLORS.text }}>{d.posts} posts</span>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: COLORS.surfaceElevated, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", borderRadius: 4,
                    background: `linear-gradient(90deg, ${COLORS.accent}, #a78bfa)`,
                    width: `${(d.posts / 250) * 100}%`, transition: "width 0.6s ease",
                  }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card style={{ padding: 22 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 2 }}>By Platform</div>
          <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 20 }}>Post distribution this month</div>
          {platformData.map((p, i) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 14 }}>{p.icon}</span>
                  <span style={{ fontSize: 12, color: COLORS.text }}>{p.name}</span>
                </div>
                <span style={{ fontSize: 12, color: COLORS.textMuted }}>{p.pct}%</span>
              </div>
              <div style={{ height: 5, borderRadius: 3, background: COLORS.surfaceElevated }}>
                <div style={{
                  height: "100%", borderRadius: 3, background: COLORS.accent,
                  width: `${p.pct}%`,
                }} />
              </div>
            </div>
          ))}
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {[
          { label: "Avg. Publish Time", value: "1.2s", icon: "⚡", color: COLORS.sky, sub: "from RSS detection to live post" },
          { label: "AI Caption Usage", value: "89%", icon: "◈", color: COLORS.accent, sub: "of posts use AI-generated captions" },
          { label: "Overall Success Rate", value: "98.6%", icon: "✓", color: COLORS.green, sub: "across all workflows this week" },
        ].map((s, i) => (
          <Card key={i} style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 11, color: COLORS.textMuted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>{s.label}</div>
                <div style={{ fontSize: 32, fontWeight: 800, color: s.color, letterSpacing: "-0.03em" }}>{s.value}</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 6 }}>{s.sub}</div>
              </div>
              <div style={{
                width: 38, height: 38, borderRadius: 8,
                background: `${s.color}18`, color: s.color, fontSize: 18,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>{s.icon}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminPage() {
  const [tab, setTab] = useState("users");
  const TABS = ["users", "workflows", "queue", "system"];

  const users = [
    { name: "Raju Kumar", email: "raju@techflow.io", role: "OWNER", plan: "PRO", workflows: 4, joined: "Jan 2024" },
    { name: "Alice Sharma", email: "alice@techflow.io", role: "ADMIN", plan: "PRO", workflows: 2, joined: "Mar 2024" },
    { name: "Bob Chen", email: "bob@startup.io", role: "MEMBER", plan: "STARTER", workflows: 1, joined: "May 2024" },
    { name: "Carol Martinez", email: "carol@agency.co", role: "MEMBER", plan: "FREE", workflows: 0, joined: "Jun 2024" },
  ];

  const queueStats = [
    { queue: "rss-poll", waiting: 2, active: 1, completed: 8421, failed: 12 },
    { queue: "article-process", waiting: 0, active: 3, completed: 11204, failed: 35 },
    { queue: "ai-generate", waiting: 1, active: 2, completed: 9980, failed: 8 },
    { queue: "publish", waiting: 4, active: 2, completed: 11204, failed: 47 },
  ];

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 28, background: COLORS.bg }}>
      <div style={{ display: "flex", gap: 4, marginBottom: 24, padding: 4, background: COLORS.surface, borderRadius: 8, border: `1px solid ${COLORS.border}`, width: "fit-content" }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: "6px 16px", borderRadius: 5, fontSize: 12, fontWeight: 600,
            background: tab === t ? COLORS.accent : "transparent",
            color: tab === t ? "#fff" : COLORS.textMuted,
            border: "none", cursor: "pointer", textTransform: "capitalize",
          }}>{t}</button>
        ))}
      </div>

      {tab === "users" && (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}>All Users ({users.length})</div>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: COLORS.surfaceElevated }}>
                {["User", "Role", "Plan", "Workflows", "Joined", ""].map(h => (
                  <th key={h} style={{ padding: "10px 20px", fontSize: 11, fontWeight: 700, color: COLORS.textMuted, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{u.name}</div>
                    <div style={{ fontSize: 11, color: COLORS.textMuted }}>{u.email}</div>
                  </td>
                  <td style={{ padding: "14px 20px" }}><Badge variant={u.role === "OWNER" ? "accent" : "default"}>{u.role}</Badge></td>
                  <td style={{ padding: "14px 20px" }}><Badge variant={u.plan === "PRO" ? "active" : u.plan === "STARTER" ? "info" : "default"}>{u.plan}</Badge></td>
                  <td style={{ padding: "14px 20px", fontSize: 13, color: COLORS.text }}>{u.workflows}</td>
                  <td style={{ padding: "14px 20px", fontSize: 12, color: COLORS.textMuted }}>{u.joined}</td>
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <Button variant="ghost" size="sm">Edit</Button>
                      <Button variant="danger" size="sm">Suspend</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "workflows" && (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}>All Workflows</div>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: COLORS.surfaceElevated }}>
                {["Workflow", "Status", "Org", "Runs", "Success Rate", ""].map(h => (
                  <th key={h} style={{ padding: "10px 20px", fontSize: 11, fontWeight: 700, color: COLORS.textMuted, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_WORKFLOWS.map((wf, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "14px 20px", fontSize: 13, fontWeight: 600, color: COLORS.text }}>{wf.name}</td>
                  <td style={{ padding: "14px 20px" }}><Badge variant={wf.status === "ACTIVE" ? "active" : wf.status === "PAUSED" ? "paused" : "default"}>{wf.status}</Badge></td>
                  <td style={{ padding: "14px 20px", fontSize: 12, color: COLORS.textMuted }}>TechFlow Inc.</td>
                  <td style={{ padding: "14px 20px", fontSize: 13, color: COLORS.text }}>{wf.runCount.toLocaleString()}</td>
                  <td style={{ padding: "14px 20px", fontSize: 13, color: wf.successRate > 95 ? COLORS.green : COLORS.amber }}>{wf.successRate}%</td>
                  <td style={{ padding: "14px 20px" }}>
                    <Button variant="ghost" size="sm">View</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "queue" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {queueStats.map((q, i) => (
            <Card key={i} style={{ padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, fontFamily: "monospace" }}>{q.queue}</div>
                </div>
                {[
                  { label: "Waiting", value: q.waiting, color: COLORS.amber },
                  { label: "Active", value: q.active, color: COLORS.sky },
                  { label: "Completed", value: q.completed.toLocaleString(), color: COLORS.green },
                  { label: "Failed", value: q.failed, color: COLORS.red },
                ].map((s, j) => (
                  <div key={j} style={{ textAlign: "center", minWidth: 80 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 10, color: COLORS.textMuted }}>{s.label}</div>
                  </div>
                ))}
                <Button variant="secondary" size="sm">Inspect</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "system" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[
            { label: "PostgreSQL", status: "healthy", latency: "2ms", version: "16.1" },
            { label: "Redis", status: "healthy", latency: "0.3ms", version: "7.2" },
            { label: "BullMQ Workers", status: "healthy", latency: "—", version: "2 replicas" },
            { label: "OpenAI API", status: "healthy", latency: "320ms", version: "GPT-4o mini" },
          ].map((s, i) => (
            <Card key={i} style={{ padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: COLORS.textMuted }}>{s.version}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <Badge variant="active">{s.status}</Badge>
                  <div style={{ fontSize: 10, color: COLORS.textMuted, marginTop: 4 }}>latency: {s.latency}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function AuthPage({ mode, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [currentMode, setCurrentMode] = useState(mode);

  return (
    <div style={{
      minHeight: "100vh", background: COLORS.bg, display: "flex",
      alignItems: "center", justifyContent: "center",
      backgroundImage: `radial-gradient(ellipse 80% 50% at 50% -20%, ${COLORS.accentDim}, transparent)`,
    }}>
      <div style={{ width: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14, margin: "0 auto 14px",
            background: `linear-gradient(135deg, ${COLORS.accent}, #a78bfa)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 26, color: "#fff", fontWeight: 800,
          }}>⟐</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.text, letterSpacing: "-0.03em" }}>ContentFlow</div>
          <div style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 4 }}>
            {currentMode === "login" ? "Sign in to your account" : "Create your account"}
          </div>
        </div>

        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 14, padding: 28,
        }}>
          {/* Google OAuth */}
          <Button variant="secondary" style={{ width: "100%", justifyContent: "center", marginBottom: 20 }}>
            <span style={{ fontSize: 16 }}>G</span>
            Continue with Google
          </Button>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <div style={{ flex: 1, height: 1, background: COLORS.border }} />
            <span style={{ fontSize: 11, color: COLORS.textMuted, fontWeight: 600 }}>OR</span>
            <div style={{ flex: 1, height: 1, background: COLORS.border }} />
          </div>

          {currentMode === "signup" && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text, marginBottom: 6 }}>Full Name</div>
              <Input placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text, marginBottom: 6 }}>Email</div>
            <Input placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} type="email" />
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text }}>Password</div>
              {currentMode === "login" && (
                <span style={{ fontSize: 12, color: COLORS.accent, cursor: "pointer" }}>Forgot password?</span>
              )}
            </div>
            <Input placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} type="password" />
          </div>

          <Button onClick={onLogin} style={{ width: "100%", justifyContent: "center" }}>
            {currentMode === "login" ? "Sign In →" : "Create Account →"}
          </Button>

          <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: COLORS.textMuted }}>
            {currentMode === "login" ? "Don't have an account? " : "Already have an account? "}
            <span
              onClick={() => setCurrentMode(currentMode === "login" ? "signup" : "login")}
              style={{ color: COLORS.accent, cursor: "pointer", fontWeight: 600 }}
            >
              {currentMode === "login" ? "Sign up" : "Sign in"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── App Shell ───────────────────────────────────────────────────────────────

export default function ContentFlowApp() {
  const [isAuthed, setIsAuthed] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [activePage, setActivePage] = useState("dashboard");
  const [showWorkflowBuilder, setShowWorkflowBuilder] = useState(false);

  if (!isAuthed) {
    return <AuthPage mode={authMode} onLogin={() => setIsAuthed(true)} />;
  }

  const pageTitle = {
    dashboard: { title: "Dashboard", subtitle: "Overview of your automation engine" },
    workflows: { title: "Workflows", subtitle: "Manage your content automation pipelines" },
    integrations: { title: "Integrations", subtitle: "Connect platforms to your publishing pipeline" },
    posts: { title: "Posts", subtitle: "Track all published and scheduled content" },
    logs: { title: "Activity Logs", subtitle: "Real-time event stream from all workflows" },
    analytics: { title: "Analytics", subtitle: "Performance metrics and publishing insights" },
    admin: { title: "Admin Panel", subtitle: "Manage users, workflows, and system health" },
  }[activePage];

  return (
    <div style={{ display: "flex", height: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'Inter', -apple-system, sans-serif", overflow: "hidden" }}>
      <Sidebar active={activePage} onNavigate={(id) => { setActivePage(id); setShowWorkflowBuilder(false); }} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <TopBar
          title={showWorkflowBuilder ? "New Workflow" : pageTitle.title}
          subtitle={showWorkflowBuilder ? "Configure your content automation pipeline" : pageTitle.subtitle}
          actions={[
            ...(activePage === "workflows" && !showWorkflowBuilder ? [
              <Button key="new" onClick={() => setShowWorkflowBuilder(true)}>
                + New Workflow
              </Button>
            ] : []),
            ...(showWorkflowBuilder ? [
              <Button key="back" variant="secondary" onClick={() => setShowWorkflowBuilder(false)}>
                ← Back to Workflows
              </Button>
            ] : []),
            ...(activePage === "dashboard" ? [
              <Button key="run" variant="secondary" size="sm">↺ Refresh</Button>
            ] : []),
          ]}
        />

        {showWorkflowBuilder ? (
          <WorkflowBuilder onBack={() => setShowWorkflowBuilder(false)} />
        ) : (
          <>
            {activePage === "dashboard" && <DashboardPage />}
            {activePage === "workflows" && <WorkflowsPage onNewWorkflow={() => setShowWorkflowBuilder(true)} />}
            {activePage === "integrations" && <IntegrationsPage />}
            {activePage === "posts" && <PostsPage />}
            {activePage === "logs" && <LogsPage />}
            {activePage === "analytics" && <AnalyticsPage />}
            {activePage === "admin" && <AdminPage />}
          </>
        )}
      </div>
    </div>
  );
}
