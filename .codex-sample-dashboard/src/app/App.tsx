import { useState, useMemo } from "react";
import {
  LayoutDashboard, Users, FolderKanban, GitBranch, BarChart3,
  Sparkles, Search, Plus, ChevronRight, AlertTriangle, CheckCircle,
  TrendingUp, Activity, UserCheck, Briefcase, Edit2, Trash2,
  X, ChevronDown, RefreshCw, Send, Shield, Zap, ArrowLeft,
  Clock, Filter, Eye, Info, Bell, Settings, Menu
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, PieChart, Pie, Legend
} from "recharts";

// ─── Types ──────────────────────────────────────────────────────────────────

type Dept = "FSOFT-Q1" | "FSOFT-Q2" | "FSOFT-Q3";
type Role = "Senior Java Developer" | "Backend Developer" | "QA Engineer" | "Java Developer" | "Frontend Developer" | "DevOps Engineer" | "Tech Lead";
type ProjectStatus = "PLANNING" | "ACTIVE" | "COMPLETED";

interface Employee {
  id: string; code: string; name: string; email: string;
  role: Role; department: Dept;
}
interface Project {
  id: string; code: string; name: string; customer: string;
  startDate: string; endDate: string; status: ProjectStatus; description: string;
}
interface Allocation {
  id: string; employeeId: string; projectId: string;
  percent: number; roleInProject: string; startDate: string; endDate: string;
}

// ─── Sample Data ─────────────────────────────────────────────────────────────

const EMPLOYEES: Employee[] = [
  { id: "e1", code: "EMP001", name: "Tuan Ho Anh", email: "tuan.hoanh@fsoft.com.vn", role: "Senior Java Developer", department: "FSOFT-Q1" },
  { id: "e2", code: "EMP002", name: "Nguyen Van A", email: "nguyen.vana@fsoft.com.vn", role: "Backend Developer", department: "FSOFT-Q1" },
  { id: "e3", code: "EMP003", name: "Tran Thi B", email: "tran.thib@fsoft.com.vn", role: "QA Engineer", department: "FSOFT-Q2" },
  { id: "e4", code: "EMP004", name: "Le Van C", email: "le.vanc@fsoft.com.vn", role: "Java Developer", department: "FSOFT-Q2" },
  { id: "e5", code: "EMP005", name: "Pham Duc D", email: "pham.ducd@fsoft.com.vn", role: "Frontend Developer", department: "FSOFT-Q1" },
  { id: "e6", code: "EMP006", name: "Vo Thi E", email: "vo.thie@fsoft.com.vn", role: "DevOps Engineer", department: "FSOFT-Q3" },
  { id: "e7", code: "EMP007", name: "Dang Minh F", email: "dang.minhf@fsoft.com.vn", role: "Tech Lead", department: "FSOFT-Q2" },
];

const PROJECTS: Project[] = [
  { id: "p1", code: "NCG", name: "Next Core Gateway", customer: "Viettel Group", startDate: "2024-01-15", endDate: "2024-12-31", status: "ACTIVE", description: "Core banking gateway modernization for Viettel's financial services platform." },
  { id: "p2", code: "GRID", name: "Grid Modernization", customer: "EVN Corporation", startDate: "2024-03-01", endDate: "2025-06-30", status: "PLANNING", description: "Smart grid infrastructure modernization project for national power grid management." },
  { id: "p3", code: "INTAI", name: "Internal AI", customer: "FPT Software", startDate: "2023-06-01", endDate: "2024-03-31", status: "COMPLETED", description: "Internal AI tooling and automation platform for FPT Software delivery teams." },
];

const ALLOCATIONS: Allocation[] = [
  { id: "a1", employeeId: "e1", projectId: "p1", percent: 80, roleInProject: "Senior Developer", startDate: "2024-01-15", endDate: "2024-12-31" },
  { id: "a2", employeeId: "e2", projectId: "p1", percent: 60, roleInProject: "Backend Developer", startDate: "2024-02-01", endDate: "2024-11-30" },
  { id: "a3", employeeId: "e3", projectId: "p1", percent: 50, roleInProject: "QA Lead", startDate: "2024-01-15", endDate: "2024-10-31" },
  { id: "a4", employeeId: "e3", projectId: "p2", percent: 45, roleInProject: "QA Engineer", startDate: "2024-03-01", endDate: "2024-09-30" },
  { id: "a5", employeeId: "e4", projectId: "p2", percent: 40, roleInProject: "Java Developer", startDate: "2024-03-01", endDate: "2025-06-30" },
  { id: "a6", employeeId: "e5", projectId: "p1", percent: 30, roleInProject: "Frontend Developer", startDate: "2024-04-01", endDate: "2024-12-31" },
  { id: "a7", employeeId: "e7", projectId: "p2", percent: 70, roleInProject: "Tech Lead", startDate: "2024-03-01", endDate: "2025-06-30" },
];

// ─── Utilities ───────────────────────────────────────────────────────────────

function calcAllocation(employeeId: string, allocs: Allocation[]): number {
  return allocs.filter(a => a.employeeId === employeeId).reduce((s, a) => s + a.percent, 0);
}

function getAllocColor(pct: number): string {
  if (pct >= 91) return "#dc2626";
  if (pct >= 80) return "#d97706";
  return "#16a34a";
}

function getAllocBg(pct: number): string {
  if (pct >= 91) return "bg-red-50 text-red-700 border-red-200";
  if (pct >= 80) return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-emerald-50 text-emerald-700 border-emerald-200";
}

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── UI Primitives ────────────────────────────────────────────────────────────

function Badge({ children, variant }: { children: React.ReactNode; variant: "success" | "warning" | "danger" | "info" | "muted" | "blue" }) {
  const cls = {
    success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border border-amber-200",
    danger: "bg-red-50 text-red-700 border border-red-200",
    info: "bg-blue-50 text-blue-700 border border-blue-200",
    blue: "bg-blue-600 text-white",
    muted: "bg-gray-100 text-gray-600 border border-gray-200",
  }[variant];
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${cls}`}>{children}</span>;
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  if (status === "ACTIVE") return <Badge variant="success">ACTIVE</Badge>;
  if (status === "PLANNING") return <Badge variant="info">PLANNING</Badge>;
  return <Badge variant="muted">COMPLETED</Badge>;
}

function WorkloadBar({ pct, showLabel = true, height = "h-2" }: { pct: number; showLabel?: boolean; height?: string }) {
  const color = getAllocColor(pct);
  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 bg-gray-100 rounded-full overflow-hidden ${height}`}>
        <div className={`h-full rounded-full transition-all`} style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: color }} />
      </div>
      {showLabel && <span className="text-xs font-medium tabular-nums w-8 text-right" style={{ color }}>{pct}%</span>}
    </div>
  );
}

function KPICard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color: string;
}) {
  return (
    <div className="bg-card rounded-lg border border-border p-5 flex gap-4 items-start">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0`} style={{ backgroundColor: color + "18" }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-semibold text-foreground mt-0.5">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function Table({ headers, children, empty }: { headers: string[]; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-gray-50/60">
            {headers.map(h => (
              <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empty ? (
            <tr><td colSpan={headers.length} className="text-center py-12 text-muted-foreground text-sm">No records found.</td></tr>
          ) : children}
        </tbody>
      </table>
    </div>
  );
}

function TR({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <tr
      onClick={onClick}
      className={`border-b border-border last:border-0 ${onClick ? "cursor-pointer hover:bg-blue-50/40 transition-colors" : "hover:bg-gray-50/60 transition-colors"}`}
    >
      {children}
    </tr>
  );
}

function TD({ children, mono }: { children: React.ReactNode; mono?: boolean }) {
  return <td className={`px-4 py-3 ${mono ? "font-mono text-xs" : ""}`}>{children}</td>;
}

function Btn({ children, onClick, variant = "primary", size = "md", disabled }: {
  children: React.ReactNode; onClick?: () => void;
  variant?: "primary" | "ghost" | "danger" | "outline"; size?: "sm" | "md"; disabled?: boolean;
}) {
  const base = "inline-flex items-center gap-1.5 font-medium rounded transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed";
  const sz = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";
  const v = {
    primary: "bg-primary text-primary-foreground hover:bg-blue-700 focus:ring-blue-500",
    ghost: "text-muted-foreground hover:bg-gray-100 hover:text-foreground focus:ring-gray-300",
    danger: "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 focus:ring-red-400",
    outline: "border border-border text-foreground hover:bg-gray-50 focus:ring-gray-300",
  }[variant];
  return (
    <button className={`${base} ${sz} ${v}`} onClick={onClick} disabled={disabled}>{children}</button>
  );
}

function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <input
        value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder ?? "Search…"}
        className="pl-8 pr-3 py-2 text-sm bg-card border border-border rounded-lg w-60 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder:text-muted-foreground"
      />
    </div>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { label: string; value: string }[] }) {
  return (
    <div className="relative">
      <select
        value={value} onChange={e => onChange(e.target.value)}
        className="pl-3 pr-8 py-2 text-sm bg-card border border-border rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
    </div>
  );
}

function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-card rounded-lg border border-border ${className}`}>{children}</div>;
}

function WarningBanner({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
      <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600" />
      <span>{children}</span>
    </div>
  );
}

function InfoBanner({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
      <Info size={16} className="shrink-0 mt-0.5 text-blue-500" />
      <span>{children}</span>
    </div>
  );
}

function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-xl border border-border shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-semibold text-foreground">{title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function FormField({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600 flex items-center gap-1"><AlertTriangle size={12} />{error}</p>}
    </div>
  );
}

function inputCls(error?: string) {
  return `w-full px-3 py-2 text-sm bg-input-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder:text-muted-foreground ${error ? "border-red-300" : "border-border"}`;
}

// ─── Navigation ───────────────────────────────────────────────────────────────

type Screen = "dashboard" | "employees" | "employee-detail" | "projects" | "project-detail" | "allocations" | "reports" | "ai-insights";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "employees", label: "Employees", icon: Users },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "allocations", label: "Allocations", icon: GitBranch },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "ai-insights", label: "AI Insights", icon: Sparkles },
];

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ allocs, navigate }: { allocs: Allocation[]; navigate: (s: Screen, id?: string) => void }) {
  const totalEmployees = EMPLOYEES.length;
  const activeProjects = PROJECTS.filter(p => p.status === "ACTIVE").length;

  const employeeStats = EMPLOYEES.map(e => {
    const total = calcAllocation(e.id, allocs);
    return { ...e, totalAlloc: total, available: 100 - total };
  });

  const overloaded = employeeStats.filter(e => e.totalAlloc > 90);
  const availableResources = employeeStats.filter(e => e.totalAlloc < 100);

  const chartData = employeeStats.map(e => ({
    name: e.name.split(" ").slice(-1)[0],
    allocated: e.totalAlloc,
    available: 100 - e.totalAlloc,
  }));

  const distribData = [
    { name: "Safe (0–79%)", value: employeeStats.filter(e => e.totalAlloc < 80).length, color: "#16a34a" },
    { name: "Near Overload (80–90%)", value: employeeStats.filter(e => e.totalAlloc >= 80 && e.totalAlloc <= 90).length, color: "#d97706" },
    { name: "Overloaded (>90%)", value: employeeStats.filter(e => e.totalAlloc > 90).length, color: "#dc2626" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Resource overview as of today — July 15, 2026</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={Users} label="Total Employees" value={totalEmployees} sub="Across all departments" color="#2563eb" />
        <KPICard icon={Briefcase} label="Active Projects" value={activeProjects} sub={`${PROJECTS.length} total projects`} color="#16a34a" />
        <KPICard icon={UserCheck} label="Available Resources" value={availableResources.length} sub="Below 100% allocation" color="#7c3aed" />
        <KPICard icon={AlertTriangle} label="Overloaded Employees" value={overloaded.length} sub="Above 90% allocation" color="#dc2626" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 p-5">
          <h3 className="text-sm font-semibold mb-4">Workload Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={20} barGap={4}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
              <Tooltip formatter={(v: number, n: string) => [`${v}%`, n === "allocated" ? "Allocated" : "Available"]} />
              <Bar dataKey="allocated" name="Allocated" radius={[3, 3, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={getAllocColor(entry.allocated)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold mb-4">Capacity Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={distribData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {distribData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Employee Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <AlertTriangle size={14} className="text-amber-500" /> Near Overload
            </h3>
            <Badge variant="warning">{overloaded.length} employees</Badge>
          </div>
          {overloaded.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              <CheckCircle size={28} className="mx-auto mb-2 text-emerald-500" />
              No overloaded employees
            </div>
          ) : (
            <div className="divide-y divide-border">
              {overloaded.map(e => (
                <div key={e.id} className="p-4 flex items-center gap-3 hover:bg-gray-50/60 cursor-pointer transition-colors" onClick={() => navigate("employee-detail", e.id)}>
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-700 text-xs font-bold shrink-0">
                    {e.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{e.name}</p>
                    <p className="text-xs text-muted-foreground">{e.role}</p>
                    <WorkloadBar pct={e.totalAlloc} height="h-1.5" />
                  </div>
                  <Badge variant="danger">{e.totalAlloc}%</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Activity size={14} className="text-emerald-500" /> Available Capacity
            </h3>
            <Badge variant="success">{availableResources.length} employees</Badge>
          </div>
          <div className="divide-y divide-border">
            {availableResources.slice(0, 5).map(e => (
              <div key={e.id} className="p-4 flex items-center gap-3 hover:bg-gray-50/60 cursor-pointer transition-colors" onClick={() => navigate("employee-detail", e.id)}>
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold shrink-0">
                  {e.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{e.name}</p>
                  <p className="text-xs text-muted-foreground">{e.role}</p>
                  <WorkloadBar pct={e.totalAlloc} height="h-1.5" />
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">{e.available}% free</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={() => navigate("employees")} variant="outline"><Plus size={14} />Add Employee</Btn>
          <Btn onClick={() => navigate("projects")} variant="outline"><Plus size={14} />Create Project</Btn>
          <Btn onClick={() => navigate("allocations")} variant="primary"><Plus size={14} />Create Allocation</Btn>
          <Btn onClick={() => navigate("reports")} variant="outline"><BarChart3 size={14} />View Reports</Btn>
        </div>
      </Card>
    </div>
  );
}

// ─── Employee Management ──────────────────────────────────────────────────────

function EmployeeManagement({ allocs, navigate }: { allocs: Allocation[]; navigate: (s: Screen, id?: string) => void }) {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);

  const depts = ["all", ...Array.from(new Set(EMPLOYEES.map(e => e.department)))];
  const roles = ["all", ...Array.from(new Set(EMPLOYEES.map(e => e.role)))];

  const filtered = EMPLOYEES.filter(e => {
    const q = search.toLowerCase();
    const matchQ = !q || e.name.toLowerCase().includes(q) || e.code.toLowerCase().includes(q) || e.email.toLowerCase().includes(q);
    const matchD = deptFilter === "all" || e.department === deptFilter;
    const matchR = roleFilter === "all" || e.role === roleFilter;
    return matchQ && matchD && matchR;
  });

  const stats = filtered.map(e => {
    const total = calcAllocation(e.id, allocs);
    return { ...e, total, available: 100 - total };
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold">Employee Management</h1>
        <p className="text-sm text-muted-foreground">{EMPLOYEES.length} total employees across all departments</p>
      </div>

      <Card>
        <div className="p-4 border-b border-border flex flex-wrap items-center gap-3 justify-between">
          <div className="flex flex-wrap gap-2 items-center">
            <SearchInput value={search} onChange={setSearch} placeholder="Search by name, code, email…" />
            <Select value={deptFilter} onChange={setDeptFilter} options={depts.map(d => ({ label: d === "all" ? "All Departments" : d, value: d }))} />
            <Select value={roleFilter} onChange={setRoleFilter} options={roles.map(r => ({ label: r === "all" ? "All Roles" : r, value: r }))} />
          </div>
          <Btn onClick={() => setShowAdd(true)}><Plus size={14} />Add Employee</Btn>
        </div>

        <Table
          headers={["Employee Code", "Full Name", "Email", "Role", "Department", "Allocation", "Available", "Action"]}
          empty={stats.length === 0}
        >
          {stats.map(e => (
            <TR key={e.id} onClick={() => navigate("employee-detail", e.id)}>
              <TD mono>{e.code}</TD>
              <TD>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold shrink-0">
                    {e.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
                  </div>
                  <span className="font-medium">{e.name}</span>
                </div>
              </TD>
              <TD><span className="text-muted-foreground text-xs">{e.email}</span></TD>
              <TD>{e.role}</TD>
              <TD><Badge variant="muted">{e.department}</Badge></TD>
              <TD>
                <div className="w-28">
                  <WorkloadBar pct={e.total} />
                </div>
              </TD>
              <TD>
                <span className={`text-xs font-medium px-2 py-0.5 rounded border ${getAllocBg(e.total)}`}>{e.available}% free</span>
              </TD>
              <TD>
                <Btn size="sm" variant="ghost" onClick={e2 => { e2.stopPropagation(); navigate("employee-detail", e.id); }}>
                  <Eye size={13} />View
                </Btn>
              </TD>
            </TR>
          ))}
        </Table>
      </Card>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Employee">
        <AddEmployeeForm onClose={() => setShowAdd(false)} />
      </Modal>
    </div>
  );
}

function AddEmployeeForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ code: "", name: "", email: "", role: "", department: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!form.code) e.code = "Employee code is required";
    if (!form.name) e.name = "Full name is required";
    if (!form.email || !form.email.includes("@")) e.email = "Valid email required";
    if (!form.role) e.role = "Role is required";
    if (!form.department) e.department = "Department is required";
    return e;
  }

  function submit() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); onClose(); }, 900);
  }

  const f = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Employee Code" error={errors.code}>
          <input className={inputCls(errors.code)} value={form.code} onChange={e => f("code")(e.target.value)} placeholder="EMP008" />
        </FormField>
        <FormField label="Department" error={errors.department}>
          <select className={inputCls(errors.department)} value={form.department} onChange={e => f("department")(e.target.value)}>
            <option value="">Select…</option>
            <option>FSOFT-Q1</option><option>FSOFT-Q2</option><option>FSOFT-Q3</option>
          </select>
        </FormField>
      </div>
      <FormField label="Full Name" error={errors.name}>
        <input className={inputCls(errors.name)} value={form.name} onChange={e => f("name")(e.target.value)} placeholder="Nguyen Van X" />
      </FormField>
      <FormField label="Email" error={errors.email}>
        <input className={inputCls(errors.email)} value={form.email} onChange={e => f("email")(e.target.value)} placeholder="nguyen.vanx@fsoft.com.vn" type="email" />
      </FormField>
      <FormField label="Role" error={errors.role}>
        <select className={inputCls(errors.role)} value={form.role} onChange={e => f("role")(e.target.value)}>
          <option value="">Select role…</option>
          {["Senior Java Developer","Backend Developer","QA Engineer","Java Developer","Frontend Developer","DevOps Engineer","Tech Lead"].map(r => <option key={r}>{r}</option>)}
        </select>
      </FormField>
      <div className="flex gap-2 justify-end pt-2">
        <Btn variant="outline" onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit} disabled={loading}>{loading ? <RefreshCw size={13} className="animate-spin" /> : <Plus size={13} />}{loading ? "Saving…" : "Add Employee"}</Btn>
      </div>
    </div>
  );
}

// ─── Employee Detail ──────────────────────────────────────────────────────────

function EmployeeDetail({ employeeId, allocs, navigate }: { employeeId: string; allocs: Allocation[]; navigate: (s: Screen, id?: string) => void }) {
  const emp = EMPLOYEES.find(e => e.id === employeeId);
  if (!emp) return <div className="p-8 text-center text-muted-foreground">Employee not found.</div>;

  const empAllocs = allocs.filter(a => a.employeeId === employeeId);
  const total = empAllocs.reduce((s, a) => s + a.percent, 0);
  const available = 100 - total;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate("employees")} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-lg font-semibold">{emp.name}</h1>
          <p className="text-sm text-muted-foreground">{emp.code} · {emp.role} · {emp.department}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 lg:col-span-1">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xl font-bold">
              {emp.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
            </div>
            <div>
              <p className="font-semibold text-foreground">{emp.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{emp.role}</p>
              <p className="text-xs text-muted-foreground">{emp.email}</p>
            </div>
            <div className="w-full pt-3 border-t border-border space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Workload</span>
                  <span className="font-medium" style={{ color: getAllocColor(total) }}>{total}% allocated</span>
                </div>
                <WorkloadBar pct={total} showLabel={false} height="h-3" />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-gray-50 rounded p-2 text-center">
                  <p className="text-muted-foreground">Allocated</p>
                  <p className="font-semibold text-base" style={{ color: getAllocColor(total) }}>{total}%</p>
                </div>
                <div className="bg-emerald-50 rounded p-2 text-center">
                  <p className="text-muted-foreground">Available</p>
                  <p className="font-semibold text-base text-emerald-700">{available}%</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold">Allocation History</h3>
          </div>
          <Table headers={["Project", "Role in Project", "Allocation %", "Start Date", "End Date"]} empty={empAllocs.length === 0}>
            {empAllocs.map(a => {
              const proj = PROJECTS.find(p => p.id === a.projectId);
              return (
                <TR key={a.id}>
                  <TD>
                    <div>
                      <p className="font-medium text-foreground">{proj?.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{proj?.code}</p>
                    </div>
                  </TD>
                  <TD>{a.roleInProject}</TD>
                  <TD>
                    <div className="w-24">
                      <WorkloadBar pct={a.percent} height="h-1.5" />
                    </div>
                  </TD>
                  <TD mono>{fmtDate(a.startDate)}</TD>
                  <TD mono>{fmtDate(a.endDate)}</TD>
                </TR>
              );
            })}
          </Table>
        </Card>
      </div>
    </div>
  );
}

// ─── Project Management ───────────────────────────────────────────────────────

function ProjectManagement({ navigate }: { navigate: (s: Screen, id?: string) => void }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);

  const filtered = PROJECTS.filter(p => {
    const q = search.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.customer.toLowerCase().includes(q);
    const matchS = statusFilter === "all" || p.status === statusFilter;
    return matchQ && matchS;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold">Project Management</h1>
        <p className="text-sm text-muted-foreground">{PROJECTS.length} total projects</p>
      </div>

      <Card>
        <div className="p-4 border-b border-border flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-2 items-center">
            <SearchInput value={search} onChange={setSearch} placeholder="Search by name, code, customer…" />
            <Select value={statusFilter} onChange={setStatusFilter} options={[
              { label: "All Statuses", value: "all" },
              { label: "Active", value: "ACTIVE" },
              { label: "Planning", value: "PLANNING" },
              { label: "Completed", value: "COMPLETED" },
            ]} />
          </div>
          <Btn onClick={() => setShowCreate(true)}><Plus size={14} />Create Project</Btn>
        </div>
        <Table headers={["Code", "Project Name", "Customer", "Start Date", "End Date", "Status", "Action"]} empty={filtered.length === 0}>
          {filtered.map(p => (
            <TR key={p.id} onClick={() => navigate("project-detail", p.id)}>
              <TD mono>{p.code}</TD>
              <TD><span className="font-medium">{p.name}</span></TD>
              <TD><span className="text-muted-foreground">{p.customer}</span></TD>
              <TD mono>{fmtDate(p.startDate)}</TD>
              <TD mono>{fmtDate(p.endDate)}</TD>
              <TD><StatusBadge status={p.status} /></TD>
              <TD>
                <Btn size="sm" variant="ghost" onClick={e => { e.stopPropagation(); navigate("project-detail", p.id); }}>
                  <Eye size={13} />View
                </Btn>
              </TD>
            </TR>
          ))}
        </Table>
      </Card>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Project">
        <CreateProjectForm onClose={() => setShowCreate(false)} />
      </Modal>
    </div>
  );
}

function CreateProjectForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ code: "", name: "", customer: "", startDate: "", endDate: "", status: "PLANNING" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!form.code) e.code = "Project code is required";
    if (!form.name) e.name = "Project name is required";
    if (!form.customer) e.customer = "Customer is required";
    if (!form.startDate) e.startDate = "Start date is required";
    if (!form.endDate) e.endDate = "End date is required";
    if (form.startDate && form.endDate && form.endDate <= form.startDate) e.endDate = "End date must be after start date";
    return e;
  }

  function submit() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); onClose(); }, 900);
  }

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Project Code" error={errors.code}>
          <input className={inputCls(errors.code)} value={form.code} onChange={f("code")} placeholder="PRJ001" />
        </FormField>
        <FormField label="Status">
          <select className={inputCls()} value={form.status} onChange={f("status")}>
            <option value="PLANNING">PLANNING</option>
            <option value="ACTIVE">ACTIVE</option>
          </select>
        </FormField>
      </div>
      <FormField label="Project Name" error={errors.name}>
        <input className={inputCls(errors.name)} value={form.name} onChange={f("name")} placeholder="Project display name" />
      </FormField>
      <FormField label="Customer" error={errors.customer}>
        <input className={inputCls(errors.customer)} value={form.customer} onChange={f("customer")} placeholder="Customer / client name" />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Start Date" error={errors.startDate}>
          <input className={inputCls(errors.startDate)} type="date" value={form.startDate} onChange={f("startDate")} />
        </FormField>
        <FormField label="End Date" error={errors.endDate}>
          <input className={inputCls(errors.endDate)} type="date" value={form.endDate} onChange={f("endDate")} />
        </FormField>
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <Btn variant="outline" onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit} disabled={loading}>{loading ? <RefreshCw size={13} className="animate-spin" /> : <Plus size={13} />}{loading ? "Saving…" : "Create Project"}</Btn>
      </div>
    </div>
  );
}

// ─── Project Detail ───────────────────────────────────────────────────────────

function ProjectDetail({ projectId, allocs, navigate, onCreateAllocation }: {
  projectId: string; allocs: Allocation[];
  navigate: (s: Screen, id?: string) => void;
  onCreateAllocation: (projectId?: string) => void;
}) {
  const proj = PROJECTS.find(p => p.id === projectId);
  if (!proj) return <div className="p-8 text-center text-muted-foreground">Project not found.</div>;

  const projAllocs = allocs.filter(a => a.projectId === projectId);
  const isCompleted = proj.status === "COMPLETED";

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate("projects")} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-lg font-semibold">{proj.name}</h1>
          <p className="text-sm text-muted-foreground">{proj.code} · {proj.customer}</p>
        </div>
      </div>

      {isCompleted && (
        <div className="flex items-start gap-2.5 p-3 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-700">
          <Shield size={16} className="shrink-0 mt-0.5 text-gray-500" />
          <span><strong>Read-only:</strong> Completed projects cannot receive new allocations.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Project Info</h3>
            <StatusBadge status={proj.status} />
          </div>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground uppercase tracking-wide">Code</dt>
              <dd className="font-mono font-medium mt-0.5">{proj.code}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground uppercase tracking-wide">Customer</dt>
              <dd className="font-medium mt-0.5">{proj.customer}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground uppercase tracking-wide">Timeline</dt>
              <dd className="mt-0.5 flex items-center gap-1 text-muted-foreground">
                <Clock size={12} />{fmtDate(proj.startDate)} → {fmtDate(proj.endDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground uppercase tracking-wide">Description</dt>
              <dd className="text-muted-foreground mt-0.5 leading-relaxed">{proj.description}</dd>
            </div>
          </dl>
          <div className="pt-2 border-t border-border">
            <Btn
              onClick={() => onCreateAllocation(projectId)}
              disabled={isCompleted}
              variant={isCompleted ? "outline" : "primary"}
            >
              <Plus size={14} />{isCompleted ? "Allocations Closed" : "Add Allocation"}
            </Btn>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold">Team Members</h3>
            <Badge variant="info">{projAllocs.length} allocations</Badge>
          </div>
          <Table headers={["Employee", "Role in Project", "Allocation %", "Start Date", "End Date"]} empty={projAllocs.length === 0}>
            {projAllocs.map(a => {
              const emp = EMPLOYEES.find(e => e.id === a.employeeId);
              const empTotal = calcAllocation(a.employeeId, allocs);
              return (
                <TR key={a.id}>
                  <TD>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold shrink-0">
                        {emp?.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
                      </div>
                      <div>
                        <p className="font-medium">{emp?.name}</p>
                        {empTotal > 90 && <Badge variant="danger">Near overload</Badge>}
                      </div>
                    </div>
                  </TD>
                  <TD>{a.roleInProject}</TD>
                  <TD><div className="w-24"><WorkloadBar pct={a.percent} height="h-1.5" /></div></TD>
                  <TD mono>{fmtDate(a.startDate)}</TD>
                  <TD mono>{fmtDate(a.endDate)}</TD>
                </TR>
              );
            })}
          </Table>
        </Card>
      </div>
    </div>
  );
}

// ─── Resource Allocation ──────────────────────────────────────────────────────

function AllocationManagement({ allocs, setAllocs, defaultProjectId }: {
  allocs: Allocation[];
  setAllocs: (a: Allocation[]) => void;
  defaultProjectId?: string;
}) {
  const [showForm, setShowForm] = useState(!!defaultProjectId);
  const [editAlloc, setEditAlloc] = useState<Allocation | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function handleDelete(id: string) {
    setAllocs(allocs.filter(a => a.id !== id));
    setDeleteId(null);
  }

  function handleSave(a: Allocation) {
    if (editAlloc) {
      setAllocs(allocs.map(x => x.id === a.id ? a : x));
    } else {
      setAllocs([...allocs, { ...a, id: `a${Date.now()}` }]);
    }
    setShowForm(false);
    setEditAlloc(null);
  }

  const enriched = allocs.map(a => {
    const emp = EMPLOYEES.find(e => e.id === a.employeeId);
    const proj = PROJECTS.find(p => p.id === a.projectId);
    const empTotal = calcAllocation(a.employeeId, allocs);
    return { ...a, empName: emp?.name, empCode: emp?.code, projName: proj?.name, projCode: proj?.code, empTotal };
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold">Resource Allocations</h1>
        <p className="text-sm text-muted-foreground">{allocs.length} total allocations</p>
      </div>

      <Card>
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-semibold">All Allocations</h3>
          <Btn onClick={() => { setEditAlloc(null); setShowForm(true); }}><Plus size={14} />Create Allocation</Btn>
        </div>
        <Table headers={["Employee", "Project", "Allocation %", "Role in Project", "Start Date", "End Date", "Risk", "Actions"]} empty={enriched.length === 0}>
          {enriched.map(a => (
            <TR key={a.id} className={a.empTotal > 90 ? "bg-red-50/30" : ""}>
              <TD>
                <div>
                  <p className="font-medium">{a.empName}</p>
                  <p className="text-xs text-muted-foreground font-mono">{a.empCode}</p>
                </div>
              </TD>
              <TD>
                <div>
                  <p className="font-medium">{a.projName}</p>
                  <p className="text-xs font-mono text-muted-foreground">{a.projCode}</p>
                </div>
              </TD>
              <TD><div className="w-24"><WorkloadBar pct={a.percent} height="h-1.5" /></div></TD>
              <TD>{a.roleInProject}</TD>
              <TD mono>{fmtDate(a.startDate)}</TD>
              <TD mono>{fmtDate(a.endDate)}</TD>
              <TD>
                {a.empTotal > 90
                  ? <Badge variant="danger"><AlertTriangle size={10} className="mr-1" />High Risk</Badge>
                  : a.empTotal >= 80
                    ? <Badge variant="warning">Near Limit</Badge>
                    : <Badge variant="success">Safe</Badge>}
              </TD>
              <TD>
                <div className="flex gap-1">
                  <Btn size="sm" variant="ghost" onClick={() => { setEditAlloc(a); setShowForm(true); }}><Edit2 size={13} /></Btn>
                  <Btn size="sm" variant="danger" onClick={() => setDeleteId(a.id)}><Trash2 size={13} /></Btn>
                </div>
              </TD>
            </TR>
          ))}
        </Table>
      </Card>

      {(showForm || editAlloc) && (
        <AllocationForm
          allocs={allocs}
          editAlloc={editAlloc}
          defaultProjectId={defaultProjectId}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditAlloc(null); }}
        />
      )}

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete">
        <div className="space-y-4">
          <p className="text-sm text-foreground">Are you sure you want to delete this allocation? This action cannot be undone.</p>
          <div className="flex gap-2 justify-end">
            <Btn variant="outline" onClick={() => setDeleteId(null)}>Cancel</Btn>
            <Btn variant="danger" onClick={() => deleteId && handleDelete(deleteId)}><Trash2 size={13} />Delete Allocation</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ─── Allocation Form ──────────────────────────────────────────────────────────

function AllocationForm({ allocs, editAlloc, defaultProjectId, onSave, onClose }: {
  allocs: Allocation[];
  editAlloc: Allocation | null;
  defaultProjectId?: string;
  onSave: (a: Allocation) => void;
  onClose: () => void;
}) {
  const initial = editAlloc ?? {
    id: "", employeeId: "", projectId: defaultProjectId ?? "",
    percent: 0, roleInProject: "", startDate: "", endDate: "",
  };
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const selectedEmp = EMPLOYEES.find(e => e.id === form.employeeId);
  const existingAlloc = form.employeeId
    ? allocs.filter(a => a.employeeId === form.employeeId && a.id !== form.id).reduce((s, a) => s + a.percent, 0)
    : 0;
  const available = 100 - existingAlloc;
  const wouldExceed = form.percent > available;

  function validate() {
    const e: Record<string, string> = {};
    if (!form.employeeId) e.employeeId = "Please select an employee";
    if (!form.projectId) e.projectId = "Please select a project";
    if (!form.percent || form.percent <= 0) e.percent = "Allocation must be greater than 0";
    if (form.percent > 100) e.percent = "Allocation cannot exceed 100%";
    if (wouldExceed) e.percent = "This allocation exceeds the employee's available capacity.";
    if (!form.roleInProject) e.roleInProject = "Role in project is required";
    if (!form.startDate) e.startDate = "Start date is required";
    if (!form.endDate) e.endDate = "End date is required";
    if (form.startDate && form.endDate && form.endDate <= form.startDate) e.endDate = "End date must be after start date";
    return e;
  }

  function submit() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => { onSave(form as Allocation); setLoading(false); }, 600);
  }

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: k === "percent" ? Number(e.target.value) : e.target.value }));

  return (
    <Card className="p-5 border-blue-200 bg-blue-50/20">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">{editAlloc ? "Edit Allocation" : "Create New Allocation"}</h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={16} /></button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-4">
          <FormField label="Employee" error={errors.employeeId}>
            <select className={inputCls(errors.employeeId)} value={form.employeeId} onChange={f("employeeId")}>
              <option value="">Select employee…</option>
              {EMPLOYEES.map(e => {
                const total = calcAllocation(e.id, allocs.filter(a => a.id !== form.id));
                return <option key={e.id} value={e.id}>{e.name} ({e.code}) — {100 - total}% available</option>;
              })}
            </select>
          </FormField>

          {selectedEmp && (
            <div className="p-3 bg-card border border-border rounded-lg space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Current workload</span>
                <span className="font-semibold" style={{ color: getAllocColor(existingAlloc) }}>{existingAlloc}%</span>
              </div>
              <WorkloadBar pct={existingAlloc} height="h-2" />
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Available capacity</span>
                <span className="font-semibold text-emerald-700">{available}%</span>
              </div>
            </div>
          )}

          <FormField label="Project" error={errors.projectId}>
            <select className={inputCls(errors.projectId)} value={form.projectId} onChange={f("projectId")}>
              <option value="">Select project…</option>
              {PROJECTS.map(p => (
                <option key={p.id} value={p.id} disabled={p.status === "COMPLETED"}>
                  {p.name} ({p.code}){p.status === "COMPLETED" ? " — COMPLETED" : ""}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Role in Project" error={errors.roleInProject}>
            <input className={inputCls(errors.roleInProject)} value={form.roleInProject} onChange={f("roleInProject")} placeholder="e.g. Senior Developer, QA Lead…" />
          </FormField>
        </div>

        <div className="space-y-4">
          <FormField label="Allocation Percent (%)" error={errors.percent}>
            <div className="space-y-2">
              <input
                type="number" min={1} max={100} step={5}
                className={inputCls(errors.percent)}
                value={form.percent || ""} onChange={f("percent")}
                placeholder="e.g. 50"
              />
              {form.percent > 0 && (
                <div>
                  <div className="text-xs text-muted-foreground mb-1">This allocation preview</div>
                  <WorkloadBar pct={Math.min(existingAlloc + form.percent, 100)} height="h-2" />
                  <div className="text-xs text-muted-foreground mt-1">Total after: {Math.min(existingAlloc + form.percent, 100)}%</div>
                </div>
              )}
            </div>
          </FormField>

          {wouldExceed && (
            <WarningBanner>
              This allocation exceeds the employee's available capacity. The employee would be at {existingAlloc + form.percent}% total.
            </WarningBanner>
          )}

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Start Date" error={errors.startDate}>
              <input type="date" className={inputCls(errors.startDate)} value={form.startDate} onChange={f("startDate")} />
            </FormField>
            <FormField label="End Date" error={errors.endDate}>
              <input type="date" className={inputCls(errors.endDate)} value={form.endDate} onChange={f("endDate")} />
            </FormField>
          </div>

          <div className="flex gap-2 pt-2">
            <Btn variant="outline" onClick={onClose}>Cancel</Btn>
            <Btn onClick={submit} disabled={loading || wouldExceed}>
              {loading ? <RefreshCw size={13} className="animate-spin" /> : editAlloc ? <Edit2 size={13} /> : <Plus size={13} />}
              {loading ? "Saving…" : editAlloc ? "Save Changes" : "Create Allocation"}
            </Btn>
          </div>
        </div>
      </div>
    </Card>
  );
}

// ─── Reports ──────────────────────────────────────────────────────────────────

function Reports({ allocs }: { allocs: Allocation[] }) {
  const [tab, setTab] = useState<"utilization" | "available" | "overloaded">("utilization");

  const stats = EMPLOYEES.map(e => {
    const total = calcAllocation(e.id, allocs);
    return { ...e, total, available: 100 - total };
  }).sort((a, b) => b.total - a.total);

  const tabs = [
    { id: "utilization", label: "Utilization Report", icon: TrendingUp },
    { id: "available", label: "Available Resources", icon: UserCheck },
    { id: "overloaded", label: "Overloaded Employees", icon: AlertTriangle },
  ] as const;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold">Reports</h1>
        <p className="text-sm text-muted-foreground">Resource utilization and capacity analysis</p>
      </div>

      <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-all ${tab === t.id ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <t.icon size={14} />{t.label}
          </button>
        ))}
      </div>

      {tab === "utilization" && (
        <Card>
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold">Utilization Report</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Overall allocation percentage per employee</p>
          </div>
          <Table headers={["Employee", "Role", "Department", "Total Allocation", "Workload"]}>
            {stats.map(e => (
              <TR key={e.id}>
                <TD>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold shrink-0">
                      {e.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
                    </div>
                    <span className="font-medium">{e.name}</span>
                  </div>
                </TD>
                <TD>{e.role}</TD>
                <TD><Badge variant="muted">{e.department}</Badge></TD>
                <TD>
                  <span className="font-semibold text-sm" style={{ color: getAllocColor(e.total) }}>{e.total}%</span>
                </TD>
                <TD><div className="w-40"><WorkloadBar pct={e.total} /></div></TD>
              </TR>
            ))}
          </Table>
        </Card>
      )}

      {tab === "available" && (
        <Card>
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold">Available Resources</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Employees with remaining capacity</p>
          </div>
          <Table headers={["Employee", "Role", "Department", "Allocated", "Available"]}>
            {stats.filter(e => e.total < 100).sort((a, b) => b.available - a.available).map(e => (
              <TR key={e.id}>
                <TD><div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold shrink-0">
                    {e.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
                  </div>
                  <span className="font-medium">{e.name}</span>
                </div></TD>
                <TD>{e.role}</TD>
                <TD><Badge variant="muted">{e.department}</Badge></TD>
                <TD><div className="w-28"><WorkloadBar pct={e.total} /></div></TD>
                <TD><span className="font-semibold text-emerald-700">{e.available}% free</span></TD>
              </TR>
            ))}
          </Table>
        </Card>
      )}

      {tab === "overloaded" && (
        <Card>
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Overloaded Employees</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Employees allocated above 90%</p>
            </div>
            {stats.filter(e => e.total > 90).length === 0 && <Badge variant="success">All clear</Badge>}
          </div>
          {stats.filter(e => e.total > 90).length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle size={36} className="mx-auto mb-3 text-emerald-500" />
              <p className="font-medium text-foreground">No overloaded employees</p>
              <p className="text-sm text-muted-foreground mt-1">All employees are within safe allocation limits.</p>
            </div>
          ) : (
            <Table headers={["Employee", "Role", "Department", "Total Allocation", "Risk Level", "Workload"]}>
              {stats.filter(e => e.total > 90).map(e => (
                <TR key={e.id}>
                  <TD><div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center text-red-700 text-xs font-bold shrink-0">
                      {e.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
                    </div>
                    <span className="font-medium">{e.name}</span>
                  </div></TD>
                  <TD>{e.role}</TD>
                  <TD><Badge variant="muted">{e.department}</Badge></TD>
                  <TD><span className="font-bold text-red-600">{e.total}%</span></TD>
                  <TD>
                    <Badge variant="danger"><AlertTriangle size={10} className="mr-1" />
                      {e.total >= 100 ? "Critical" : "High Risk"}
                    </Badge>
                  </TD>
                  <TD><div className="w-40"><WorkloadBar pct={e.total} /></div></TD>
                </TR>
              ))}
            </Table>
          )}
        </Card>
      )}
    </div>
  );
}

// ─── AI Insights ──────────────────────────────────────────────────────────────

function AIInsights({ allocs }: { allocs: Allocation[] }) {
  const [recPrompt, setRecPrompt] = useState("Find Java Developer with at least 50% available");
  const [recLoading, setRecLoading] = useState(false);
  const [recResults, setRecResults] = useState<typeof EMPLOYEES[0][]>([]);
  const [recDone, setRecDone] = useState(false);

  const [riskPrompt, setRiskPrompt] = useState("Next sprint needs 2 more Java Developers");
  const [riskLoading, setRiskLoading] = useState(false);
  const [riskResult, setRiskResult] = useState<null | { level: string; capacityUsed: number; available50: number; warnings: string[] }>(null);

  const stats = EMPLOYEES.map(e => ({ ...e, total: calcAllocation(e.id, allocs), available: 100 - calcAllocation(e.id, allocs) }));

  function runRec() {
    setRecLoading(true);
    setRecDone(false);
    setTimeout(() => {
      const javaDevs = stats.filter(e =>
        (e.role.toLowerCase().includes("java") || e.role.toLowerCase().includes("backend")) && e.available >= 50
      );
      setRecResults(javaDevs);
      setRecDone(true);
      setRecLoading(false);
    }, 1400);
  }

  function runRisk() {
    setRiskLoading(true);
    setRiskResult(null);
    setTimeout(() => {
      const javaDevs = stats.filter(e => e.role.toLowerCase().includes("java") || e.role.toLowerCase().includes("backend"));
      const available = javaDevs.filter(e => e.available >= 50);
      const avgCap = javaDevs.reduce((s, e) => s + e.total, 0) / Math.max(javaDevs.length, 1);
      const warnings: string[] = [];
      if (available.length < 2) warnings.push(`Only ${available.length} Java Developer(s) available with ≥50% capacity — demand cannot be fully met.`);
      if (avgCap > 70) warnings.push("Average Java Developer utilization is above 70% — allocation risk is elevated.");
      const overloaded = javaDevs.filter(e => e.total > 90);
      if (overloaded.length) warnings.push(`${overloaded.length} Java Developer(s) already near overload and cannot absorb additional work.`);
      setRiskResult({
        level: available.length >= 2 ? "LOW" : available.length === 1 ? "MEDIUM" : "HIGH",
        capacityUsed: Math.round(avgCap),
        available50: available.length,
        warnings,
      });
      setRiskLoading(false);
    }, 1600);
  }

  const riskColors: Record<string, string> = { LOW: "text-emerald-700 bg-emerald-50 border-emerald-200", MEDIUM: "text-amber-700 bg-amber-50 border-amber-200", HIGH: "text-red-700 bg-red-50 border-red-200" };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold flex items-center gap-2"><Sparkles size={18} className="text-blue-500" />AI Insights</h1>
        <p className="text-sm text-muted-foreground">AI-assisted resource recommendations and delivery risk analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* AI Resource Recommendation */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <Zap size={16} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Resource Recommendation</h3>
              <p className="text-xs text-muted-foreground">Find the best-fit employees for your needs</p>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Your query</label>
            <textarea
              value={recPrompt} onChange={e => setRecPrompt(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-sm bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder:text-muted-foreground resize-none"
              placeholder="Describe the resource you need…"
            />
          </div>
          <Btn onClick={runRec} disabled={recLoading || !recPrompt.trim()}>
            {recLoading ? <RefreshCw size={13} className="animate-spin" /> : <Send size={13} />}
            {recLoading ? "Analyzing…" : "Find Resources"}
          </Btn>

          {recDone && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{recResults.length} recommended resources</p>
              {recResults.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground bg-gray-50 rounded-lg">
                  No matching employees found with the required capacity.
                </div>
              ) : recResults.map(e => {
                const stat = stats.find(s => s.id === e.id)!;
                return (
                  <div key={e.id} className="flex items-center gap-3 p-3 bg-blue-50/60 border border-blue-100 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-blue-800 text-xs font-bold shrink-0">
                      {e.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">{e.name}</p>
                      <p className="text-xs text-muted-foreground">{e.role} · {e.department}</p>
                      <WorkloadBar pct={stat.total} height="h-1.5" />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-700">{stat.available}%</p>
                      <p className="text-xs text-muted-foreground">available</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* AI Risk Detection */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
              <Shield size={16} className="text-amber-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Delivery Risk Detection</h3>
              <p className="text-xs text-muted-foreground">Analyze upcoming resource demand against current capacity</p>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Demand scenario</label>
            <textarea
              value={riskPrompt} onChange={e => setRiskPrompt(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-sm bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder:text-muted-foreground resize-none"
              placeholder="Describe upcoming resource demand…"
            />
          </div>
          <Btn onClick={runRisk} disabled={riskLoading || !riskPrompt.trim()} variant="outline">
            {riskLoading ? <RefreshCw size={13} className="animate-spin" /> : <Activity size={13} />}
            {riskLoading ? "Analyzing…" : "Analyze Risk"}
          </Btn>

          {riskResult && (
            <div className="space-y-3">
              <div className={`flex items-center gap-3 p-3 rounded-lg border font-semibold ${riskColors[riskResult.level]}`}>
                <Shield size={18} />
                <div>
                  <p className="text-sm">Risk Level: <strong>{riskResult.level}</strong></p>
                  <p className="text-xs font-normal mt-0.5">Based on current team allocation data</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-foreground">{riskResult.capacityUsed}%</p>
                  <p className="text-xs text-muted-foreground">Avg. team capacity used</p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-emerald-700">{riskResult.available50}</p>
                  <p className="text-xs text-muted-foreground">Resources with ≥50% free</p>
                </div>
              </div>
              {riskResult.warnings.length > 0 && (
                <div className="space-y-2">
                  {riskResult.warnings.map((w, i) => (
                    <WarningBanner key={i}>{w}</WarningBanner>
                  ))}
                </div>
              )}
              {riskResult.warnings.length === 0 && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-800">
                  <CheckCircle size={15} className="text-emerald-600 shrink-0" />
                  Sufficient capacity available — no delivery risk detected.
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function Sidebar({ active, navigate, collapsed, setCollapsed }: {
  active: Screen; navigate: (s: Screen) => void; collapsed: boolean; setCollapsed: (v: boolean) => void;
}) {
  return (
    <aside className={`flex flex-col shrink-0 transition-all duration-200 ${collapsed ? "w-14" : "w-56"}`}
      style={{ background: "var(--sidebar)", color: "var(--sidebar-foreground)", borderRight: "1px solid var(--sidebar-border)" }}>
      <div className="flex items-center gap-2.5 px-4 py-4 border-b" style={{ borderColor: "var(--sidebar-border)" }}>
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-blue-500 flex items-center justify-center text-white text-xs font-bold">R</div>
            <div>
              <p className="text-sm font-bold text-white leading-none">RAMS</p>
              <p className="text-[10px] leading-none mt-0.5" style={{ color: "var(--sidebar-foreground)", opacity: 0.6 }}>Resource Manager</p>
            </div>
          </div>
        )}
        {collapsed && <div className="w-7 h-7 rounded bg-blue-500 flex items-center justify-center text-white text-xs font-bold mx-auto">R</div>}
      </div>

      <nav className="flex-1 py-3 space-y-0.5 px-2">
        {NAV_ITEMS.map(item => {
          const isActive = active === item.id || (active === "employee-detail" && item.id === "employees") || (active === "project-detail" && item.id === "projects");
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id as Screen)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-all ${isActive ? "text-white" : "hover:text-white"}`}
              style={{
                backgroundColor: isActive ? "var(--sidebar-accent)" : "transparent",
                color: isActive ? "white" : "var(--sidebar-foreground)",
              }}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={16} className="shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="px-2 py-3 border-t" style={{ borderColor: "var(--sidebar-border)" }}>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs transition-all hover:text-white"
          style={{ color: "var(--sidebar-foreground)" }}
        >
          <Menu size={15} className="shrink-0" />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}

// ─── Top Header ───────────────────────────────────────────────────────────────

function TopHeader({ screen }: { screen: Screen }) {
  const labels: Record<Screen, string> = {
    dashboard: "Dashboard",
    employees: "Employees",
    "employee-detail": "Employee Detail",
    projects: "Projects",
    "project-detail": "Project Detail",
    allocations: "Allocations",
    reports: "Reports",
    "ai-insights": "AI Insights",
  };
  return (
    <header className="h-12 bg-card border-b border-border flex items-center justify-between px-5 shrink-0">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>RAMS</span>
        <ChevronRight size={14} />
        <span className="text-foreground font-medium">{labels[screen]}</span>
      </div>
      <div className="flex items-center gap-2">
        <button className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
          <Bell size={16} />
        </button>
        <button className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
          <Settings size={16} />
        </button>
        <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">PM</div>
      </div>
    </header>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [allocs, setAllocs] = useState<Allocation[]>(ALLOCATIONS);
  const [collapsed, setCollapsed] = useState(false);
  const [allocationProjectId, setAllocationProjectId] = useState<string | undefined>();

  function navigate(s: Screen, id?: string) {
    setScreen(s);
    setSelectedId(id);
    if (s !== "allocations") setAllocationProjectId(undefined);
  }

  function handleCreateAllocation(projectId?: string) {
    setAllocationProjectId(projectId);
    setScreen("allocations");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background font-[Inter,sans-serif] text-foreground">
      <Sidebar active={screen} navigate={navigate} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <TopHeader screen={screen} />
        <main className="flex-1 overflow-y-auto p-5">
          {screen === "dashboard" && <Dashboard allocs={allocs} navigate={navigate} />}
          {screen === "employees" && <EmployeeManagement allocs={allocs} navigate={navigate} />}
          {screen === "employee-detail" && selectedId && <EmployeeDetail employeeId={selectedId} allocs={allocs} navigate={navigate} />}
          {screen === "projects" && <ProjectManagement navigate={navigate} />}
          {screen === "project-detail" && selectedId && (
            <ProjectDetail projectId={selectedId} allocs={allocs} navigate={navigate} onCreateAllocation={handleCreateAllocation} />
          )}
          {screen === "allocations" && (
            <AllocationManagement allocs={allocs} setAllocs={setAllocs} defaultProjectId={allocationProjectId} />
          )}
          {screen === "reports" && <Reports allocs={allocs} />}
          {screen === "ai-insights" && <AIInsights allocs={allocs} />}
        </main>
      </div>
    </div>
  );
}
