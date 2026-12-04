// Badge colors per resource type, shared by the public Resources page and the admin list.
// Keep the class names as full literal strings so Tailwind generates them.
export const RESOURCE_TYPE_COLORS: Record<string, string> = {
  'Deliverable': 'bg-blue-100 text-blue-800',
  'Publication': 'bg-purple-100 text-purple-800',
  'Better Practice Guide': 'bg-green-100 text-green-800',
  'Policy Brief': 'bg-amber-100 text-amber-800',
  'Data & DMP': 'bg-cyan-100 text-cyan-800',
};

export function resourceTypeColor(type: string): string {
  return RESOURCE_TYPE_COLORS[type] ?? 'bg-gray-100 text-gray-800';
}
