export type StatusTone = "green" | "amber" | "red" | "neutral" | "blue";

export type Shop = {
  id: string;
  name: string;
  platform: "Shopify" | "Amazon" | "WooCommerce" | "Custom API";
  domain: string;
  status: "connected" | "pending" | "error" | "disabled";
  syncStatus: "healthy" | "warning" | "failed" | "waiting";
  lastSyncedAt: string;
  productsCount: number;
  ordersCount: number;
  customersCount: number;
  country: string;
  language: string;
  connectedAgentIds: string[];
  availableScopes: string[];
  syncIssues: string[];
};

export type Agent = {
  id: string;
  name: string;
  role: "Support" | "Sales" | "Returns" | "After-hours";
  status: "active" | "draft" | "paused";
  description: string;
  tone: string;
  language: string;
  instructions: string;
  fallbackBehavior: string;
  escalationRules: string;
  linkedShopIds: string[];
  linkedFaqIds: string[];
  permissions: string[];
  callsHandled: number;
  resolutionRate: number;
  escalationRate: number;
  avgCallDuration: number;
  lastActiveAt: string;
};

export type Faq = {
  id: string;
  question: string;
  answer: string;
  categoryId: string;
  categoryName: string;
  status: "published" | "draft" | "needs review";
  linkedShopIds: string[];
  linkedAgentIds: string[];
  usageCount: number;
  helpfulnessScore: number;
  lastUpdatedAt: string;
};

export type Conversation = {
  id: string;
  customerName: string;
  customerEmail: string;
  shopId: string;
  agentId: string;
  startedAt: string;
  durationSeconds: number;
  status: "completed" | "escalated" | "failed" | "in review";
  outcome: string;
  primaryIntent: string;
  summary: string;
  tags: string[];
  confidenceScore: number;
  actionsTaken: string[];
  createdTaskIds: string[];
  orderId: string;
  sentiment: "positive" | "neutral" | "negative";
  transcript: {
    speaker: "customer" | "agent" | "system";
    type: "voice" | "action";
    message: string;
  }[];
};

export type Task = {
  id: string;
  title: string;
  description: string;
  type: string;
  status: "open" | "in progress" | "waiting" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  shopId: string;
  agentId: string;
  conversationId: string;
  customerName: string;
  assignee: string;
  dueAt: string;
  source: "conversation" | "manual";
};

export const shops: Shop[] = [
  {
    id: "shop_001",
    name: "Northwind Apparel",
    platform: "Shopify",
    domain: "northwind-apparel.myshopify.com",
    status: "connected",
    syncStatus: "healthy",
    lastSyncedAt: "2026-04-16T08:40:00",
    productsCount: 842,
    ordersCount: 12840,
    customersCount: 9340,
    country: "Germany",
    language: "German",
    connectedAgentIds: ["agent_001", "agent_003"],
    availableScopes: ["products.read", "orders.read", "customers.read", "returns.write"],
    syncIssues: []
  },
  {
    id: "shop_002",
    name: "Urban Bottle Co.",
    platform: "Shopify",
    domain: "urbanbottleco.myshopify.com",
    status: "connected",
    syncStatus: "warning",
    lastSyncedAt: "2026-04-16T07:18:00",
    productsCount: 216,
    ordersCount: 6720,
    customersCount: 5118,
    country: "Netherlands",
    language: "English",
    connectedAgentIds: ["agent_001", "agent_002", "agent_003"],
    availableScopes: ["products.read", "orders.read", "returns.write", "discounts.write"],
    syncIssues: ["Discount sync delayed"]
  },
  {
    id: "shop_003",
    name: "Velora Skincare",
    platform: "Shopify",
    domain: "velora-skincare.myshopify.com",
    status: "pending",
    syncStatus: "waiting",
    lastSyncedAt: "2026-04-15T17:26:00",
    productsCount: 128,
    ordersCount: 4021,
    customersCount: 3380,
    country: "United States",
    language: "English",
    connectedAgentIds: ["agent_002"],
    availableScopes: ["products.read", "orders.read"],
    syncIssues: ["Return permissions missing"]
  },
  {
    id: "shop_004",
    name: "Peak Supply",
    platform: "Amazon",
    domain: "amazon.com/peak-supply",
    status: "disabled",
    syncStatus: "waiting",
    lastSyncedAt: "2026-04-10T11:04:00",
    productsCount: 0,
    ordersCount: 0,
    customersCount: 0,
    country: "United States",
    language: "English",
    connectedAgentIds: [],
    availableScopes: [],
    syncIssues: ["Marketplace connector in beta"]
  }
];

export const agents: Agent[] = [
  {
    id: "agent_001",
    name: "Clara",
    role: "Support",
    status: "active",
    description: "Handles order status, shipping questions and common service requests.",
    tone: "Friendly professional",
    language: "German + English",
    instructions: "Verify order context, answer clearly, and create a task when refund confidence is low.",
    fallbackBehavior: "Create a follow-up task below 70% confidence.",
    escalationRules: "Escalate payment disputes, damaged items over 100 EUR and angry customers.",
    linkedShopIds: ["shop_001", "shop_002"],
    linkedFaqIds: ["faq_001", "faq_002", "faq_003", "faq_006"],
    permissions: ["orders.read", "products.read", "returns.start", "tasks.create"],
    callsHandled: 1284,
    resolutionRate: 0.78,
    escalationRate: 0.12,
    avgCallDuration: 184,
    lastActiveAt: "2026-04-16T09:12:00"
  },
  {
    id: "agent_002",
    name: "Milo",
    role: "Sales",
    status: "active",
    description: "Answers product questions and helps customers choose the right product.",
    tone: "Confident and concise",
    language: "English",
    instructions: "Recommend products only from the connected catalog and disclose availability.",
    fallbackBehavior: "Offer a callback when the customer needs sizing or compatibility advice.",
    escalationRules: "Escalate bulk orders and business customer requests.",
    linkedShopIds: ["shop_002", "shop_003"],
    linkedFaqIds: ["faq_004", "faq_005"],
    permissions: ["products.read", "discounts.write", "tasks.create"],
    callsHandled: 612,
    resolutionRate: 0.71,
    escalationRate: 0.08,
    avgCallDuration: 211,
    lastActiveAt: "2026-04-16T08:48:00"
  },
  {
    id: "agent_003",
    name: "Rhea",
    role: "Returns",
    status: "draft",
    description: "Guides returns, refund checks and exception handling.",
    tone: "Calm and empathetic",
    language: "German",
    instructions: "Start standard returns and escalate refund exceptions with concise context.",
    fallbackBehavior: "Ask for order number and create a refund review task if unclear.",
    escalationRules: "Escalate damaged items, missing parcels and high-value refunds.",
    linkedShopIds: ["shop_001", "shop_002"],
    linkedFaqIds: ["faq_002", "faq_003"],
    permissions: ["orders.read", "returns.start", "tasks.create"],
    callsHandled: 248,
    resolutionRate: 0.66,
    escalationRate: 0.19,
    avgCallDuration: 236,
    lastActiveAt: "2026-04-15T16:12:00"
  }
];

export const faqs: Faq[] = [
  {
    id: "faq_001",
    question: "How can customers check their order status?",
    answer: "Customers can use the tracking link in their shipping confirmation email. The assistant may also look up the order with email address or order number.",
    categoryId: "shipping",
    categoryName: "Shipping",
    status: "published",
    linkedShopIds: ["shop_001", "shop_002"],
    linkedAgentIds: ["agent_001"],
    usageCount: 342,
    helpfulnessScore: 0.91,
    lastUpdatedAt: "2026-04-14T13:20:00"
  },
  {
    id: "faq_002",
    question: "What is the return window?",
    answer: "Most products can be returned within 30 days if they are unused and in original packaging. Exceptions apply for hygiene products and final sale items.",
    categoryId: "returns",
    categoryName: "Returns",
    status: "published",
    linkedShopIds: ["shop_001", "shop_002", "shop_003"],
    linkedAgentIds: ["agent_001", "agent_003"],
    usageCount: 286,
    helpfulnessScore: 0.87,
    lastUpdatedAt: "2026-04-12T09:02:00"
  },
  {
    id: "faq_003",
    question: "When does a refund require human review?",
    answer: "Refunds above 100 EUR, damaged item claims and missing parcel disputes should be reviewed by the support team before confirmation.",
    categoryId: "refunds",
    categoryName: "Refunds",
    status: "needs review",
    linkedShopIds: ["shop_001", "shop_002"],
    linkedAgentIds: ["agent_001", "agent_003"],
    usageCount: 98,
    helpfulnessScore: 0.76,
    lastUpdatedAt: "2026-04-10T15:44:00"
  },
  {
    id: "faq_004",
    question: "Can the assistant recommend product bundles?",
    answer: "Yes. The assistant may recommend bundles when product compatibility, stock and active campaigns are available in the connected shop data.",
    categoryId: "product-info",
    categoryName: "Product info",
    status: "published",
    linkedShopIds: ["shop_002", "shop_003"],
    linkedAgentIds: ["agent_002"],
    usageCount: 74,
    helpfulnessScore: 0.84,
    lastUpdatedAt: "2026-04-13T10:12:00"
  },
  {
    id: "faq_005",
    question: "How should discount questions be handled?",
    answer: "The assistant can explain active campaigns and may create a small recovery discount when the agent has discount permissions.",
    categoryId: "discounts",
    categoryName: "Discounts",
    status: "draft",
    linkedShopIds: ["shop_002"],
    linkedAgentIds: ["agent_002"],
    usageCount: 41,
    helpfulnessScore: 0.79,
    lastUpdatedAt: "2026-04-11T12:12:00"
  },
  {
    id: "faq_006",
    question: "What happens when a package is delayed?",
    answer: "The assistant should check tracking, explain the current carrier status and create a task if the package has no update for more than five business days.",
    categoryId: "shipping",
    categoryName: "Shipping",
    status: "published",
    linkedShopIds: ["shop_001"],
    linkedAgentIds: ["agent_001"],
    usageCount: 214,
    helpfulnessScore: 0.89,
    lastUpdatedAt: "2026-04-15T08:32:00"
  }
];

export const conversations: Conversation[] = [
  {
    id: "conv_001",
    customerName: "Lena Hoffmann",
    customerEmail: "lena.hoffmann@example.com",
    shopId: "shop_001",
    agentId: "agent_001",
    startedAt: "2026-04-16T08:21:00",
    durationSeconds: 192,
    status: "completed",
    outcome: "Resolved",
    primaryIntent: "Order status",
    summary: "Customer asked about delayed delivery. Clara checked Shopify and shared the DHL tracking status.",
    tags: ["order-status", "shipping", "resolved"],
    confidenceScore: 0.94,
    actionsTaken: ["order_lookup", "tracking_status_shared"],
    createdTaskIds: [],
    orderId: "#1842",
    sentiment: "neutral",
    transcript: [
      { speaker: "customer", type: "voice", message: "Where is my order? It should have arrived yesterday." },
      { speaker: "system", type: "action", message: "Shopify order #1842 retrieved successfully." },
      { speaker: "agent", type: "voice", message: "I found your order. It is with DHL and scheduled for delivery tomorrow." }
    ]
  },
  {
    id: "conv_002",
    customerName: "Markus Weber",
    customerEmail: "markus.weber@example.com",
    shopId: "shop_002",
    agentId: "agent_003",
    startedAt: "2026-04-16T07:44:00",
    durationSeconds: 318,
    status: "escalated",
    outcome: "Refund review",
    primaryIntent: "Damaged item",
    summary: "Customer reported a damaged glass bottle. Rhea created a high-priority refund review task.",
    tags: ["refund", "damaged-item", "escalated"],
    confidenceScore: 0.72,
    actionsTaken: ["return_started", "task_created"],
    createdTaskIds: ["task_001"],
    orderId: "#7719",
    sentiment: "negative",
    transcript: [
      { speaker: "customer", type: "voice", message: "The bottle arrived broken and I want a refund." },
      { speaker: "system", type: "action", message: "Order #7719 value is 124 EUR. Refund threshold exceeded." },
      { speaker: "agent", type: "voice", message: "I started the review and flagged this for our support team today." }
    ]
  },
  {
    id: "conv_003",
    customerName: "Ava Miller",
    customerEmail: "ava.miller@example.com",
    shopId: "shop_003",
    agentId: "agent_002",
    startedAt: "2026-04-15T18:10:00",
    durationSeconds: 246,
    status: "completed",
    outcome: "Sales opportunity",
    primaryIntent: "Product recommendation",
    summary: "Customer asked for skincare bundle advice. Milo recommended two compatible products and offered a callback.",
    tags: ["sales", "product-info"],
    confidenceScore: 0.88,
    actionsTaken: ["product_lookup", "bundle_recommendation"],
    createdTaskIds: ["task_002"],
    orderId: "-",
    sentiment: "positive",
    transcript: [
      { speaker: "customer", type: "voice", message: "Which serum works best with the night cream?" },
      { speaker: "system", type: "action", message: "Product compatibility data retrieved from Velora Skincare." },
      { speaker: "agent", type: "voice", message: "The hydrating serum pairs best with that cream and is currently in stock." }
    ]
  },
  {
    id: "conv_004",
    customerName: "Jonas Kruger",
    customerEmail: "jonas.kruger@example.com",
    shopId: "shop_001",
    agentId: "agent_001",
    startedAt: "2026-04-15T16:30:00",
    durationSeconds: 121,
    status: "in review",
    outcome: "FAQ missing",
    primaryIntent: "Warranty",
    summary: "Customer asked about waterproof warranty terms. Clara could not find a current policy entry.",
    tags: ["warranty", "knowledge-gap"],
    confidenceScore: 0.51,
    actionsTaken: ["task_created"],
    createdTaskIds: ["task_003"],
    orderId: "#1811",
    sentiment: "neutral",
    transcript: [
      { speaker: "customer", type: "voice", message: "Is the jacket warranty still valid after heavy rain damage?" },
      { speaker: "system", type: "action", message: "No matching warranty FAQ found." },
      { speaker: "agent", type: "voice", message: "I will have our team confirm the warranty terms and follow up." }
    ]
  }
];

export const tasks: Task[] = [
  {
    id: "task_001",
    title: "Review damaged item refund",
    description: "Customer reported a damaged glass bottle. Refund value exceeds automatic approval threshold.",
    type: "Refund review",
    status: "open",
    priority: "high",
    shopId: "shop_002",
    agentId: "agent_003",
    conversationId: "conv_002",
    customerName: "Markus Weber",
    assignee: "Sophie Hartmann",
    dueAt: "2026-04-17T12:00:00",
    source: "conversation"
  },
  {
    id: "task_002",
    title: "Follow up on skincare bundle",
    description: "Customer may buy a routine bundle and asked for human advice on sensitive skin.",
    type: "Sales follow-up",
    status: "in progress",
    priority: "medium",
    shopId: "shop_003",
    agentId: "agent_002",
    conversationId: "conv_003",
    customerName: "Ava Miller",
    assignee: "Noah Brandt",
    dueAt: "2026-04-16T15:30:00",
    source: "conversation"
  },
  {
    id: "task_003",
    title: "Add waterproof warranty FAQ",
    description: "Knowledge gap detected after a customer warranty question.",
    type: "FAQ missing",
    status: "waiting",
    priority: "low",
    shopId: "shop_001",
    agentId: "agent_001",
    conversationId: "conv_004",
    customerName: "Jonas Kruger",
    assignee: "Emma Keller",
    dueAt: "2026-04-19T10:00:00",
    source: "conversation"
  }
];
