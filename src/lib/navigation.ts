import { Activity, AudioLines, BookOpen, Bot, Calendar, CircleDot, Crosshair, GitFork, LayoutGrid,
  Link2, ListTodo, Settings2, Sparkles, Rocket, Target, UsersRound, Waypoints } from "lucide-react";

export const navigation = [
  { label: "Command", items: [
    { path: "/command-center", label: "Command Center", icon: LayoutGrid },
    { path: "/daily-briefing", label: "Daily Briefing", icon: Calendar },
    { path: "/focus", label: "Focus Mode", icon: Crosshair },
  ] },
  { label: "Growth", items: [
    { path: "/strategy/roadmap", label: "Strategy Roadmap", icon: Waypoints },
    { path: "/strategy/sprint", label: "Launch Sprint", icon: Rocket },
    { path: "/strategy/missions", label: "Missions", icon: Target },
    { path: "/strategy/market-maze", label: "Market Maze", icon: GitFork },
    { path: "/operations/tasks", label: "Task Management", icon: ListTodo },
    { path: "/crm/creators", label: "Prospect CRM", icon: UsersRound },
  ] },
  { label: "Intelligence", items: [
    { path: "/agents", label: "AI Workforce", icon: Bot },
    { path: "/intelligence/sources", label: "Source Library", icon: BookOpen },
    { path: "/settings/integrations", label: "Integrations", icon: Link2 },
  ] },
  { label: "System", items: [
    { path: "/settings", label: "Settings", icon: Settings2 },
  ] },
];

export const extraPages = [
  { path: "/notifications", label: "Notifications", icon: Activity },
  { path: "/operations/approvals", label: "Approvals", icon: CircleDot },
  { path: "/ai-copilot", label: "AI Copilot", icon: Sparkles },
  { path: "/analytics", label: "Analytics", icon: AudioLines },
];
export const pages = [...navigation.flatMap(group => group.items), ...extraPages];
export const aliases: Record<string, string> = {
  "/": "/command-center", "/overview": "/command-center", "/strategy": "/strategy/roadmap",
  "/operations": "/operations/tasks", "/crm": "/crm/creators", "/intelligence": "/intelligence/sources",
  "/strategy/experiments": "/strategy/market-maze", "/strategy/objectives": "/strategy/roadmap",
};
