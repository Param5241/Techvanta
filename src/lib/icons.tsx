import {
  CloudCog,
  Code2,
  Cpu,
  Database,
  Globe,
  Headset,
  Layers,
  LayoutDashboard,
  Lock,
  Network,
  PenTool,
  Server,
  ShieldCheck,
  Smartphone,
  Terminal,
  Workflow,
  type LucideIcon,
} from 'lucide-react';

export const SERVICE_ICON_MAP: Record<string, LucideIcon> = {
  Code2,
  Globe,
  LayoutDashboard,
  Smartphone,
  Terminal,
  ShieldCheck,
  Network,
  CloudCog,
  PenTool,
  Headset,
  Database,
  Server,
  Cpu,
  Layers,
  Lock,
  Workflow,
};

export const SERVICE_ICON_OPTIONS = Object.keys(SERVICE_ICON_MAP);

export function getServiceIcon(name: string): LucideIcon {
  return SERVICE_ICON_MAP[name] || Code2;
}
