"use client";

import {
  Activity,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock,
  Database,
  FileText,
  Headphones,
  LayoutDashboard,
  ListChecks,
  MessageSquareText,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Zap
} from "lucide-react";
import { useMemo, useState } from "react";
import { agents, conversations, faqs, shops, tasks, type Agent, type Conversation, type Faq, type Shop, type Task } from "@/lib/mock-data";
import { cn, formatDateTime, formatDuration, formatNumber } from "@/lib/utils";
import { Badge, Button, Card, Drawer, Input, Modal, Select, Textarea } from "@/components/ui";

type Page = "overview" | "shops" | "knowledge" | "agents" | "conversations" | "tasks";

const navItems: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "shops", label: "Shop Integrations", icon: Store },
  { id: "knowledge", label: "Knowledge Base", icon: FileText },
  { id: "agents", label: "Agents", icon: Bot },
  { id: "conversations", label: "Conversations", icon: MessageSquareText },
  { id: "tasks", label: "Actions", icon: ListChecks }
];

const pageCopy: Record<Page, { title: string; description: string }> = {
  overview: {
    title: "Overview",
    description: "Live operating view for your commerce voice assistants."
  },
  shops: {
    title: "Shop Integrations",
    description: "Connect commerce data so agents can answer product, order and return questions."
  },
  knowledge: {
    title: "Knowledge Base",
    description: "Manage reusable answers and policies used during calls."
  },
  agents: {
    title: "Agents",
    description: "Configure specialized voice agents for support, sales and returns."
  },
  conversations: {
    title: "Conversations",
    description: "Review call outcomes, transcripts, intents and generated actions."
  },
  tasks: {
    title: "Actions",
    description: "Track follow-ups, exceptions and work created from conversations."
  }
};

function toneForStatus(value: string) {
  if (["connected", "healthy", "active", "completed", "resolved", "published", "done"].includes(value)) return "green";
  if (["pending", "waiting", "draft", "in progress", "in review", "needs review"].includes(value)) return "amber";
  if (["error", "failed", "urgent", "high", "escalated"].includes(value)) return "red";
  return "neutral";
}

function findShop(id: string) {
  return shops.find((shop) => shop.id === id);
}

function findAgent(id: string) {
  return agents.find((agent) => agent.id === id);
}

function RelationPills({ ids, type }: { ids: string[]; type: "shop" | "agent" | "faq" }) {
  const labels = ids.map((id) => {
    if (type === "shop") return findShop(id)?.name;
    if (type === "agent") return findAgent(id)?.name;
    return faqs.find((faq) => faq.id === id)?.categoryName;
  });

  return (
    <div className="flex flex-wrap gap-1.5">
      {labels.filter(Boolean).slice(0, 3).map((label) => (
        <Badge key={label} tone="neutral">
          {label}
        </Badge>
      ))}
    </div>
  );
}

function PageHeader({
  page,
  onPrimary
}: {
  page: Page;
  onPrimary: () => void;
}) {
  const action: Record<Page, string> = {
    overview: "Run test call",
    shops: "Add shop",
    knowledge: "New FAQ",
    agents: "Create agent",
    conversations: "Export",
    tasks: "Create task"
  };

  return (
    <div className="flex flex-col gap-4 border-b bg-background/82 px-6 py-5 backdrop-blur lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{pageCopy[page].title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{pageCopy[page].description}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline">
          <Settings className="h-4 w-4" />
          Settings
        </Button>
        <Button onClick={onPrimary}>
          <Plus className="h-4 w-4" />
          {action[page]}
        </Button>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ElementType;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
        </div>
        <span className="rounded-md bg-secondary p-2 text-secondary-foreground">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{detail}</p>
    </Card>
  );
}

function OverviewPage({ setPage, openConversation }: { setPage: (page: Page) => void; openConversation: (conversation: Conversation) => void }) {
  const resolved = Math.round((conversations.filter((item) => item.status === "completed").length / conversations.length) * 100);
  const openTasks = tasks.filter((task) => task.status !== "done").length;

  return (
    <div className="space-y-6 p-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Calls today" value="148" detail="+18% compared with yesterday" icon={Headphones} />
        <MetricCard label="Resolved automatically" value={`${resolved}%`} detail="Across support and returns calls" icon={CheckCircle2} />
        <MetricCard label="Escalation rate" value="12%" detail="4 high-priority cases this week" icon={CircleAlert} />
        <MetricCard label="Open actions" value={String(openTasks)} detail="2 due in the next 24 hours" icon={ListChecks} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b p-4">
            <div>
              <h2 className="font-semibold">Recent conversations</h2>
              <p className="text-sm text-muted-foreground">Newest calls across connected shops</p>
            </div>
            <Button variant="ghost" onClick={() => setPage("conversations")}>
              View all
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="divide-y">
            {conversations.slice(0, 4).map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => openConversation(conversation)}
                className="grid w-full gap-3 px-4 py-3 text-left transition hover:bg-muted md:grid-cols-[1fr_140px_120px]"
              >
                <div>
                  <p className="font-medium">{conversation.customerName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{conversation.summary}</p>
                </div>
                <div className="text-sm text-muted-foreground">{findAgent(conversation.agentId)?.name} · {findShop(conversation.shopId)?.name}</div>
                <div className="flex items-center justify-start gap-2 md:justify-end">
                  <Badge tone={toneForStatus(conversation.status)}>{conversation.status}</Badge>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-4">
            <h2 className="font-semibold">Agent health</h2>
            <div className="mt-4 space-y-3">
              {agents.map((agent) => (
                <button
                  key={agent.id}
                  className="flex w-full items-center justify-between rounded-md border p-3 text-left transition hover:bg-muted"
                  onClick={() => setPage("agents")}
                >
                  <div>
                    <p className="font-medium">{agent.name}</p>
                    <p className="text-sm text-muted-foreground">{agent.role} · {Math.round(agent.resolutionRate * 100)}% resolved</p>
                  </div>
                  <Badge tone={toneForStatus(agent.status)}>{agent.status}</Badge>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="font-semibold">Activity</h2>
            <div className="mt-4 space-y-4">
              {[
                ["Shop sync completed", "Northwind Apparel imported 42 new orders", "2 min ago"],
                ["Conversation escalated", "Damaged item refund requires review", "28 min ago"],
                ["FAQ suggestion", "Warranty question detected as knowledge gap", "1 h ago"]
              ].map(([title, detail, time]) => (
                <div key={title} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-teal-500" />
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-sm text-muted-foreground">{detail}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ShopsPage({ openShop }: { openShop: (shop: Shop) => void }) {
  const [platform, setPlatform] = useState("All");

  const filtered = shops.filter((shop) => platform === "All" || shop.platform === platform);

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-2">
        {["All", "Shopify", "Amazon", "WooCommerce", "Custom API"].map((item) => (
          <Button key={item} variant={platform === item ? "primary" : "outline"} onClick={() => setPlatform(item)}>
            {item}
          </Button>
        ))}
      </div>
      <Card className="overflow-hidden">
        <div className="grid grid-cols-[1.2fr_0.7fr_0.7fr_0.8fr_0.9fr] border-b px-4 py-3 text-xs font-medium uppercase text-muted-foreground">
          <span>Shop</span>
          <span>Platform</span>
          <span>Status</span>
          <span>Data</span>
          <span>Last sync</span>
        </div>
        <div className="divide-y">
          {filtered.map((shop) => (
            <button
              key={shop.id}
              onClick={() => openShop(shop)}
              className="grid w-full grid-cols-[1.2fr_0.7fr_0.7fr_0.8fr_0.9fr] items-center px-4 py-4 text-left transition hover:bg-muted"
            >
              <div>
                <p className="font-medium">{shop.name}</p>
                <p className="text-sm text-muted-foreground">{shop.domain}</p>
              </div>
              <span className="text-sm">{shop.platform}</span>
              <Badge tone={toneForStatus(shop.status)}>{shop.status}</Badge>
              <span className="text-sm text-muted-foreground">{formatNumber(shop.productsCount)} products · {formatNumber(shop.ordersCount)} orders</span>
              <span className="text-sm text-muted-foreground">{formatDateTime(shop.lastSyncedAt)}</span>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function KnowledgePage({ openFaq }: { openFaq: (faq: Faq) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(faqs.map((faq) => faq.categoryName)))];
  const filtered = faqs.filter((faq) => {
    const matchesQuery = `${faq.question} ${faq.answer} ${faq.categoryName}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "All" || faq.categoryName === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search FAQs, policies or categories" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <Select value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
      </div>
      <Card className="overflow-hidden">
        <div className="divide-y">
          {filtered.map((faq) => (
            <button key={faq.id} onClick={() => openFaq(faq)} className="grid w-full gap-3 px-4 py-4 text-left transition hover:bg-muted lg:grid-cols-[1.3fr_0.55fr_0.6fr_0.6fr]">
              <div>
                <p className="font-medium">{faq.question}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{faq.answer}</p>
              </div>
              <span className="text-sm text-muted-foreground">{faq.categoryName}</span>
              <RelationPills ids={faq.linkedAgentIds} type="agent" />
              <div className="flex items-center justify-between gap-2 lg:justify-end">
                <Badge tone={toneForStatus(faq.status)}>{faq.status}</Badge>
                <span className="text-sm text-muted-foreground">{faq.usageCount} uses</span>
              </div>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function AgentsPage({ openAgent }: { openAgent: (agent: Agent) => void }) {
  const [selected, setSelected] = useState(agents[0]);
  const [tab, setTab] = useState("Overview");
  const [testDone, setTestDone] = useState(false);
  const tabs = ["Overview", "Instructions", "Knowledge", "Shops", "Voice & Tone", "Test Call"];

  return (
    <div className="grid gap-6 p-6 xl:grid-cols-[360px_1fr]">
      <Card className="overflow-hidden">
        <div className="border-b p-4">
          <h2 className="font-semibold">Configured agents</h2>
          <p className="text-sm text-muted-foreground">Specialized roles for commerce calls</p>
        </div>
        <div className="divide-y">
          {agents.map((agent) => (
            <button
              key={agent.id}
              onClick={() => {
                setSelected(agent);
                openAgent(agent);
              }}
              className={cn("w-full px-4 py-4 text-left transition hover:bg-muted", selected.id === agent.id && "bg-secondary/55")}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{agent.name}</p>
                  <p className="text-sm text-muted-foreground">{agent.role} · {agent.tone}</p>
                </div>
                <Badge tone={toneForStatus(agent.status)}>{agent.status}</Badge>
              </div>
              <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                <span>{formatNumber(agent.callsHandled)} calls</span>
                <span>{Math.round(agent.resolutionRate * 100)}% resolved</span>
              </div>
            </button>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold">{selected.name}</h2>
                <Badge tone={toneForStatus(selected.status)}>{selected.status}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{selected.description}</p>
            </div>
            <Button variant="outline" onClick={() => openAgent(selected)}>Open detail</Button>
          </div>
          <div className="mt-5 flex gap-2 overflow-x-auto">
            {tabs.map((item) => (
              <Button key={item} variant={tab === item ? "primary" : "ghost"} onClick={() => setTab(item)} className="shrink-0">
                {item}
              </Button>
            ))}
          </div>
        </div>
        <div className="p-5">
          {tab === "Overview" && (
            <div className="grid gap-4 md:grid-cols-3">
              <MetricCard label="Resolution rate" value={`${Math.round(selected.resolutionRate * 100)}%`} detail="Last 30 days" icon={CheckCircle2} />
              <MetricCard label="Avg. duration" value={formatDuration(selected.avgCallDuration)} detail="Across completed calls" icon={Clock} />
              <MetricCard label="Escalation rate" value={`${Math.round(selected.escalationRate * 100)}%`} detail="Tasks created after calls" icon={CircleAlert} />
            </div>
          )}
          {tab === "Instructions" && (
            <div className="grid gap-4">
              <label className="space-y-2">
                <span className="text-sm font-medium">System instructions</span>
                <Textarea defaultValue={selected.instructions} />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium">Escalation rules</span>
                <Textarea defaultValue={selected.escalationRules} />
              </label>
            </div>
          )}
          {tab === "Knowledge" && (
            <div className="space-y-3">
              {faqs.filter((faq) => selected.linkedFaqIds.includes(faq.id)).map((faq) => (
                <div key={faq.id} className="rounded-md border p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{faq.question}</p>
                    <Badge tone={toneForStatus(faq.status)}>{faq.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{faq.categoryName} · {faq.usageCount} uses</p>
                </div>
              ))}
            </div>
          )}
          {tab === "Shops" && (
            <div className="grid gap-3 md:grid-cols-2">
              {shops.filter((shop) => selected.linkedShopIds.includes(shop.id)).map((shop) => (
                <div key={shop.id} className="rounded-md border p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{shop.name}</p>
                    <Badge tone={toneForStatus(shop.status)}>{shop.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{shop.platform} · {shop.availableScopes.join(", ")}</p>
                </div>
              ))}
            </div>
          )}
          {tab === "Voice & Tone" && (
            <div className="grid gap-4 md:grid-cols-3">
              <label className="space-y-2">
                <span className="text-sm font-medium">Tone</span>
                <Select defaultValue={selected.tone}><option>{selected.tone}</option><option>Premium and calm</option><option>Direct and precise</option></Select>
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium">Language</span>
                <Select defaultValue={selected.language}><option>{selected.language}</option><option>German</option><option>English</option></Select>
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium">Answer style</span>
                <Select defaultValue="Short answers"><option>Short answers</option><option>Detailed explanations</option><option>Empathetic support</option></Select>
              </label>
            </div>
          )}
          {tab === "Test Call" && (
            <div className="rounded-lg border bg-muted/40 p-5">
              <p className="font-medium">Scenario: Where is my order?</p>
              <p className="mt-2 text-sm text-muted-foreground">Clara will retrieve an order, read shipping status and decide whether a task is needed.</p>
              <Button className="mt-4" onClick={() => setTestDone(true)}>
                <Zap className="h-4 w-4" />
                Start mock call
              </Button>
              {testDone && (
                <div className="mt-4 rounded-md border bg-card p-4">
                  <p className="font-medium">Test call completed</p>
                  <p className="mt-1 text-sm text-muted-foreground">Order #1842 found. DHL delivery expected tomorrow. No follow-up task created.</p>
                  <Badge className="mt-3" tone="green">94% confidence</Badge>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function ConversationsPage({ openConversation }: { openConversation: (conversation: Conversation) => void }) {
  const [status, setStatus] = useState("All");
  const filtered = conversations.filter((conversation) => status === "All" || conversation.status === status);

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap gap-2">
        {["All", "completed", "escalated", "in review", "failed"].map((item) => (
          <Button key={item} variant={status === item ? "primary" : "outline"} onClick={() => setStatus(item)}>
            {item}
          </Button>
        ))}
      </div>
      <Card className="overflow-hidden">
        <div className="divide-y">
          {filtered.map((conversation) => (
            <button key={conversation.id} onClick={() => openConversation(conversation)} className="grid w-full gap-3 px-4 py-4 text-left transition hover:bg-muted lg:grid-cols-[1fr_0.7fr_0.6fr_0.6fr_0.6fr]">
              <div>
                <p className="font-medium">{conversation.customerName}</p>
                <p className="mt-1 text-sm text-muted-foreground">{conversation.primaryIntent} · {conversation.summary}</p>
              </div>
              <span className="text-sm text-muted-foreground">{findAgent(conversation.agentId)?.name} · {findShop(conversation.shopId)?.name}</span>
              <span className="text-sm text-muted-foreground">{formatDuration(conversation.durationSeconds)}</span>
              <Badge tone={toneForStatus(conversation.status)}>{conversation.status}</Badge>
              <span className="text-sm text-muted-foreground">{formatDateTime(conversation.startedAt)}</span>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function TasksPage({ openTask }: { openTask: (task: Task) => void }) {
  const [localTasks, setLocalTasks] = useState(tasks);

  return (
    <div className="grid gap-4 p-6 xl:grid-cols-4">
      {["open", "in progress", "waiting", "done"].map((status) => (
        <div key={status} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold capitalize">{status}</h2>
            <Badge>{localTasks.filter((task) => task.status === status).length}</Badge>
          </div>
          {localTasks.filter((task) => task.status === status).map((task) => (
            <Card key={task.id} className="p-4">
              <button className="w-full text-left" onClick={() => openTask(task)}>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium">{task.title}</p>
                  <Badge tone={toneForStatus(task.priority)}>{task.priority}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{task.description}</p>
                <p className="mt-3 text-xs text-muted-foreground">{task.customerName} · {findShop(task.shopId)?.name}</p>
              </button>
              <Select
                className="mt-4 w-full"
                value={task.status}
                onChange={(event) =>
                  setLocalTasks((current) => current.map((item) => item.id === task.id ? { ...item, status: event.target.value as Task["status"] } : item))
                }
              >
                <option value="open">Open</option>
                <option value="in progress">In progress</option>
                <option value="waiting">Waiting for customer</option>
                <option value="done">Done</option>
              </Select>
            </Card>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [page, setPage] = useState<Page>("overview");
  const [modal, setModal] = useState<null | "shop" | "faq" | "agent" | "task" | "test">(null);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [selectedFaq, setSelectedFaq] = useState<Faq | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const primaryAction = () => {
    if (page === "shops") setModal("shop");
    else if (page === "knowledge") setModal("faq");
    else if (page === "agents") setModal("agent");
    else if (page === "tasks") setModal("task");
    else if (page === "overview") setModal("test");
  };

  const drawerTitle = useMemo(() => {
    if (selectedShop) return selectedShop.name;
    if (selectedFaq) return "FAQ detail";
    if (selectedAgent) return `${selectedAgent.name} configuration`;
    if (selectedConversation) return `Conversation ${selectedConversation.id}`;
    if (selectedTask) return selectedTask.title;
    return "";
  }, [selectedAgent, selectedConversation, selectedFaq, selectedShop, selectedTask]);

  const closeDrawer = () => {
    setSelectedShop(null);
    setSelectedFaq(null);
    setSelectedAgent(null);
    setSelectedConversation(null);
    setSelectedTask(null);
  };

  return (
    <main className="min-h-screen dashboard-grid">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r bg-card/86 backdrop-blur lg:block">
          <div className="flex h-16 items-center gap-3 border-b px-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold">VoxCommerce</p>
              <p className="text-xs text-muted-foreground">AI voice operations</p>
            </div>
          </div>
          <nav className="space-y-1 p-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground",
                  page === item.id && "bg-secondary text-secondary-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </nav>
          <div className="mx-3 mt-6 rounded-lg border bg-background p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Database className="h-4 w-4 text-teal-600" />
              Shopify sync
            </div>
            <p className="mt-2 text-xs text-muted-foreground">3,284 records updated across connected stores today.</p>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <div className="flex h-16 items-center justify-between border-b bg-card/86 px-4 backdrop-blur lg:hidden">
            <div className="font-semibold">VoxCommerce</div>
            <Select value={page} onChange={(event) => setPage(event.target.value as Page)}>
              {navItems.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </Select>
          </div>
          <PageHeader page={page} onPrimary={primaryAction} />
          {page === "overview" && <OverviewPage setPage={setPage} openConversation={setSelectedConversation} />}
          {page === "shops" && <ShopsPage openShop={setSelectedShop} />}
          {page === "knowledge" && <KnowledgePage openFaq={setSelectedFaq} />}
          {page === "agents" && <AgentsPage openAgent={setSelectedAgent} />}
          {page === "conversations" && <ConversationsPage openConversation={setSelectedConversation} />}
          {page === "tasks" && <TasksPage openTask={setSelectedTask} />}
        </section>
      </div>

      <Modal title="Connect Shopify shop" open={modal === "shop"} onClose={() => setModal(null)}>
        <div className="space-y-4">
          <label className="space-y-2">
            <span className="text-sm font-medium">Platform</span>
            <Select defaultValue="Shopify"><option>Shopify</option><option>Amazon Beta</option><option>WooCommerce</option></Select>
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">Shop domain</span>
            <Input placeholder="brand.myshopify.com" />
          </label>
          <div className="rounded-md border bg-muted/50 p-3 text-sm text-muted-foreground">
            Permissions requested: products.read, orders.read, customers.read, returns.write, tasks.create.
          </div>
          <Button className="w-full" onClick={() => setModal(null)}>Connect mock shop</Button>
        </div>
      </Modal>

      <Modal title="Create FAQ" open={modal === "faq"} onClose={() => setModal(null)}>
        <div className="space-y-4">
          <Input placeholder="Question" />
          <Textarea placeholder="Answer the agent should use during calls" />
          <Select><option>Shipping</option><option>Returns</option><option>Payments</option><option>Product info</option></Select>
          <Button className="w-full" onClick={() => setModal(null)}>Save FAQ</Button>
        </div>
      </Modal>

      <Modal title="Create agent" open={modal === "agent"} onClose={() => setModal(null)}>
        <div className="space-y-4">
          <Input placeholder="Agent name" />
          <Select><option>Support</option><option>Sales</option><option>Returns</option><option>After-hours</option></Select>
          <Textarea placeholder="System instructions" />
          <Button className="w-full" onClick={() => setModal(null)}>Create agent</Button>
        </div>
      </Modal>

      <Modal title="Create task" open={modal === "task"} onClose={() => setModal(null)}>
        <div className="space-y-4">
          <Input placeholder="Task title" />
          <Textarea placeholder="What needs to happen?" />
          <Select><option>High priority</option><option>Medium priority</option><option>Low priority</option></Select>
          <Button className="w-full" onClick={() => setModal(null)}>Create task</Button>
        </div>
      </Modal>

      <Modal title="Mock test call" open={modal === "test"} onClose={() => setModal(null)}>
        <div className="space-y-4">
          <div className="rounded-md border p-4">
            <p className="font-medium">Scenario: Return request for order #7719</p>
            <p className="mt-2 text-sm text-muted-foreground">Rhea checks return policy, detects a refund threshold and creates a review task.</p>
          </div>
          <Button className="w-full" onClick={() => setModal(null)}>Run scenario</Button>
        </div>
      </Modal>

      <Drawer title={drawerTitle} open={Boolean(drawerTitle)} onClose={closeDrawer}>
        {selectedShop && (
          <div className="space-y-5">
            <div className="flex gap-2"><Badge tone={toneForStatus(selectedShop.status)}>{selectedShop.status}</Badge><Badge tone={toneForStatus(selectedShop.syncStatus)}>{selectedShop.syncStatus}</Badge></div>
            <p className="text-sm text-muted-foreground">{selectedShop.domain}</p>
            <div className="grid gap-3 md:grid-cols-3">
              <MetricCard label="Products" value={formatNumber(selectedShop.productsCount)} detail="Available to agents" icon={ShoppingBag} />
              <MetricCard label="Orders" value={formatNumber(selectedShop.ordersCount)} detail="Synced from store" icon={Activity} />
              <MetricCard label="Customers" value={formatNumber(selectedShop.customersCount)} detail={selectedShop.country} icon={Headphones} />
            </div>
            <div><h3 className="font-medium">Connected agents</h3><div className="mt-2"><RelationPills ids={selectedShop.connectedAgentIds} type="agent" /></div></div>
            <div><h3 className="font-medium">Scopes</h3><p className="mt-2 text-sm text-muted-foreground">{selectedShop.availableScopes.join(", ")}</p></div>
          </div>
        )}
        {selectedFaq && (
          <div className="space-y-5">
            <Badge tone={toneForStatus(selectedFaq.status)}>{selectedFaq.status}</Badge>
            <div><h3 className="font-medium">{selectedFaq.question}</h3><p className="mt-2 text-sm text-muted-foreground">{selectedFaq.answer}</p></div>
            <div className="grid gap-3 md:grid-cols-2"><MetricCard label="Usage" value={String(selectedFaq.usageCount)} detail="Conversation references" icon={MessageSquareText} /><MetricCard label="Helpfulness" value={`${Math.round(selectedFaq.helpfulnessScore * 100)}%`} detail="Mock evaluation" icon={CheckCircle2} /></div>
            <div><h3 className="font-medium">Linked agents</h3><div className="mt-2"><RelationPills ids={selectedFaq.linkedAgentIds} type="agent" /></div></div>
          </div>
        )}
        {selectedAgent && (
          <div className="space-y-5">
            <div className="flex gap-2"><Badge tone={toneForStatus(selectedAgent.status)}>{selectedAgent.status}</Badge><Badge tone="blue">{selectedAgent.role}</Badge></div>
            <p className="text-sm text-muted-foreground">{selectedAgent.description}</p>
            <div className="grid gap-3 md:grid-cols-2"><MetricCard label="Calls" value={formatNumber(selectedAgent.callsHandled)} detail="Handled total" icon={Headphones} /><MetricCard label="Resolved" value={`${Math.round(selectedAgent.resolutionRate * 100)}%`} detail="Last 30 days" icon={CheckCircle2} /></div>
            <div><h3 className="font-medium">Instructions</h3><p className="mt-2 text-sm text-muted-foreground">{selectedAgent.instructions}</p></div>
            <div><h3 className="font-medium">Linked shops</h3><div className="mt-2"><RelationPills ids={selectedAgent.linkedShopIds} type="shop" /></div></div>
          </div>
        )}
        {selectedConversation && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2"><Badge tone={toneForStatus(selectedConversation.status)}>{selectedConversation.status}</Badge><Badge tone="blue">{selectedConversation.outcome}</Badge><Badge>{Math.round(selectedConversation.confidenceScore * 100)}% confidence</Badge></div>
            <p className="text-sm text-muted-foreground">{selectedConversation.summary}</p>
            <div className="rounded-md border p-4">
              <h3 className="font-medium">Context</h3>
              <p className="mt-2 text-sm text-muted-foreground">{selectedConversation.customerName} · {selectedConversation.orderId} · {findShop(selectedConversation.shopId)?.name} · {findAgent(selectedConversation.agentId)?.name}</p>
            </div>
            <div className="space-y-3">
              <h3 className="font-medium">Transcript</h3>
              {selectedConversation.transcript.map((line, index) => (
                <div key={`${line.message}-${index}`} className={cn("rounded-md border p-3", line.speaker === "system" && "bg-muted")}>
                  <p className="text-xs font-medium uppercase text-muted-foreground">{line.speaker} · {line.type}</p>
                  <p className="mt-1 text-sm">{line.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {selectedTask && (
          <div className="space-y-5">
            <div className="flex gap-2"><Badge tone={toneForStatus(selectedTask.status)}>{selectedTask.status}</Badge><Badge tone={toneForStatus(selectedTask.priority)}>{selectedTask.priority}</Badge></div>
            <p className="text-sm text-muted-foreground">{selectedTask.description}</p>
            <div className="rounded-md border p-4">
              <h3 className="font-medium">Ownership</h3>
              <p className="mt-2 text-sm text-muted-foreground">{selectedTask.assignee} · Due {formatDateTime(selectedTask.dueAt)}</p>
            </div>
            <div className="rounded-md border p-4">
              <h3 className="font-medium">Source</h3>
              <p className="mt-2 text-sm text-muted-foreground">{selectedTask.customerName} · {findShop(selectedTask.shopId)?.name} · {findAgent(selectedTask.agentId)?.name}</p>
            </div>
          </div>
        )}
      </Drawer>
    </main>
  );
}
