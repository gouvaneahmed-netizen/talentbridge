import React from "react";
import {
  Briefcase,
  Building2,
  Car,
  Code2,
  Cpu,
  Factory,
  GraduationCap,
  HardHat,
  Layers,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Car,
  Cpu,
  Zap,
  Factory,
  Code2,
  Truck,
  HardHat,
  Layers,
  Briefcase,
  Building2,
  GraduationCap,
  ShieldCheck,
  Wrench,
};

export function DomainIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const IconComponent = ICON_MAP[name] ?? Layers;
  return <IconComponent className={className} aria-hidden="true" />;
}
