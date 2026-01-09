export const APPLICATION_TYPES = {
  web: {
    value: "web",
    label: "Web Application",
    icon: "🌐",
    description: "Traditional web app with server-side rendering",
  },
  spa: {
    value: "spa",
    label: "Single Page Application",
    icon: "⚡",
    description: "Client-side rendered application",
  },
  native: {
    value: "native",
    label: "Native Application",
    icon: "📱",
    description: "Mobile or desktop application",
  },
  machine: {
    value: "machine",
    label: "Machine to Machine",
    icon: "🤖",
    description: "Backend service or API",
  },
} as const;

export const APPLICATION_TYPE_ICONS: Record<string, string> = {
  web: APPLICATION_TYPES.web.icon,
  spa: APPLICATION_TYPES.spa.icon,
  native: APPLICATION_TYPES.native.icon,
  machine: APPLICATION_TYPES.machine.icon,
};

export const APPLICATION_TYPE_LIST = Object.values(APPLICATION_TYPES);

export const getApplicationTypeIcon = (type: string | undefined): string => {
  if (!type) return "🏷️";
  return APPLICATION_TYPE_ICONS[type.toLowerCase()] || "🏷️";
};

export const getApplicationTypeLabel = (type: string | undefined): string => {
  if (!type) return "Unknown";
  const typeKey = type.toLowerCase() as keyof typeof APPLICATION_TYPES;
  return APPLICATION_TYPES[typeKey]?.label || "Unknown";
};
