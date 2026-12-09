import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

export interface UserRecord {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: "ADMIN" | "MEMBER";
  createdAt: string;
  lastLoginAt: string | null;
}

export interface ProviderItem {
  slug: string;
  name: string;
  category: string;
  description: string;
}

export interface IntegrationItem {
  id: string;
  userId: string;
  providerSlug: string;
  providerName: string;
  category: string;
  name: string;
  environment: "production" | "staging" | "development";
  status: "CONFIGURED" | "DISCONNECTED";
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface AlertItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "OPEN" | "ACKNOWLEDGED" | "RESOLVED";
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  userId: string;
  action: string;
  description: string;
  category: string;
  status: "SUCCESS" | "FAILURE";
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ALERT";
  isRead: boolean;
  createdAt: string;
}

export const PROVIDERS: ProviderItem[] = [
  { slug: "aws", name: "AWS", category: "Cloud Infrastructure", description: "Cloud resource & IAM monitoring (upcoming)" },
  { slug: "terraform", name: "Terraform", category: "Infrastructure as Code", description: "Workspace & plan tracking (upcoming)" },
  { slug: "ansible", name: "Ansible", category: "Configuration Management", description: "Playbook execution visibility (upcoming)" },
  { slug: "puppet", name: "Puppet", category: "Configuration Management", description: "Node compliance tracking (upcoming)" },
  { slug: "nagios", name: "Nagios", category: "Infrastructure Monitoring", description: "Host & service checks (upcoming)" },
  { slug: "docker", name: "Docker", category: "Container Management", description: "Container inventory & health (upcoming)" },
  { slug: "kubernetes", name: "Kubernetes", category: "Container Orchestration", description: "Cluster & workload status (upcoming)" },
  { slug: "jenkins", name: "Jenkins", category: "CI/CD Automation", description: "Build & deployment pipelines (upcoming)" },
  { slug: "github-actions", name: "GitHub Actions", category: "CI/CD Workflows", description: "Workflow runs & releases (upcoming)" },
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.resolve(__dirname, "../../.data/store.json");

interface PersistedShape {
  users: UserRecord[];
  integrations: IntegrationItem[];
  alerts: AlertItem[];
  activity: ActivityItem[];
  notifications: NotificationItem[];
}

class MemoryStore {
  public users: UserRecord[] = [];
  public integrations: IntegrationItem[] = [];
  public alerts: AlertItem[] = [];
  public activity: ActivityItem[] = [];
  public notifications: NotificationItem[] = [];

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (!fs.existsSync(DATA_FILE)) return;
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<PersistedShape>;
      this.users = Array.isArray(parsed.users) ? parsed.users : [];
      this.integrations = Array.isArray(parsed.integrations) ? parsed.integrations : [];
      this.alerts = Array.isArray(parsed.alerts) ? parsed.alerts : [];
      this.activity = Array.isArray(parsed.activity) ? parsed.activity : [];
      this.notifications = Array.isArray(parsed.notifications) ? parsed.notifications : [];
    } catch {
      // Fallback cleanly to empty in-memory arrays if file is unreadable
    }
  }

  reset() {
    this.users = [];
    this.integrations = [];
    this.alerts = [];
    this.activity = [];
    this.notifications = [];
  }

  save() {
    if (process.env.NODE_ENV === "test") return;
    try {
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      const payload: PersistedShape = {
        users: this.users,
        integrations: this.integrations,
        alerts: this.alerts,
        activity: this.activity,
        notifications: this.notifications,
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(payload, null, 2), "utf8");
    } catch {
      // Ignore write errors in read-only environments
    }
  }

  addActivity(
    userId: string,
    action: string,
    description: string,
    category: string,
    status: ActivityItem["status"] = "SUCCESS"
  ) {
    this.activity.unshift({
      id: crypto.randomUUID(),
      userId,
      action,
      description,
      category,
      status,
      createdAt: new Date().toISOString(),
    });
    if (this.activity.length > 200) {
      this.activity.length = 200;
    }
    this.save();
  }

  addNotification(
    userId: string,
    title: string,
    message: string,
    type: NotificationItem["type"] = "INFO"
  ) {
    this.notifications.unshift({
      id: crypto.randomUUID(),
      userId,
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    this.save();
  }
}

export const store = new MemoryStore();
