import type { ActivityType, CustomerRecord } from '../types/crm';

const interactionLabels = {
  call: 'تماس‌ها',
  sms: 'پیام‌ها',
  task: 'کارها',
  note: 'یادداشت‌ها',
  system: 'سیستمی',
};

export const tabLabels = {
  overview: 'نمای کلی',
  ...interactionLabels,
  deals: 'فرصت‌های فروش',
  invoices: 'فاکتورها',
  tickets: 'تیکت‌ها',
  files: 'پیوست‌ها',
};

export type InteractionTab = keyof typeof interactionLabels;
export type WorkspaceTab = keyof typeof tabLabels;

export function isInteractionTab(tab: WorkspaceTab | null): tab is InteractionTab | null {
  return tab === null || tab in interactionLabels;
}

export function interactionType(type: ActivityType): InteractionTab | null {
  if (type === 'invoice' || type === 'ticket') return null;
  return type === 'call_cluster' ? 'call' : type;
}

export const shortcutLabels = {
  task: 'کار جدید',
  note: 'یادداشت جدید',
  deals: 'فرصت فروش جدید',
  invoices: 'صدور فاکتور',
  tickets: 'تیکت جدید',
  files: 'افزودن فایل',
} satisfies Partial<Record<WorkspaceTab, string>>;

export type ShortcutTab = keyof typeof shortcutLabels;

export function isShortcutTab(id: WorkspaceTab): id is ShortcutTab {
  return Object.hasOwn(shortcutLabels, id);
}

export interface WorkspaceLayout {
  shortcuts: ShortcutTab[];
  order: WorkspaceTab[];
  hidden: WorkspaceTab[];
  showInsight: boolean;
  showCounts: boolean;
  startWithNoTab: boolean;
}

const storageKey = 'elit.customer360.layout.v1';
export const defaultLayout: WorkspaceLayout = {
  order: Object.keys(tabLabels) as WorkspaceTab[],
  hidden: [],
  shortcuts: ['task', 'note', 'deals', 'tickets'],
  showInsight: true,
  showCounts: true,
  startWithNoTab: false,
};

export function loadLayout(): WorkspaceLayout {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (!Array.isArray(saved?.order) || !Array.isArray(saved.hidden)) return defaultLayout;
    // Drop obsolete or duplicate IDs and include any tabs added since the last visit.
    const known = (id: unknown): id is WorkspaceTab =>
      typeof id === 'string' && Object.hasOwn(tabLabels, id);
    const savedOrder: WorkspaceTab[] = saved.order.filter(known);
    if (!savedOrder.includes('overview')) savedOrder.unshift('overview');
    const order = [...new Set([...savedOrder, ...defaultLayout.order])];
    const hidden = order.filter(id => saved.hidden.includes(id));
    return {
      order,
      shortcuts: Array.isArray(saved.shortcuts)
        ? order.filter(isShortcutTab).filter(id => saved.shortcuts.includes(id))
        : defaultLayout.shortcuts,
      hidden: hidden.length === order.length ? [] : hidden,
      showInsight: saved.showInsight !== false,
      showCounts: saved.showCounts !== false,
      startWithNoTab: saved.startWithNoTab === true,
    };
  } catch {
    return defaultLayout;
  }
}

export function saveLayout(layout: WorkspaceLayout) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(layout));
    return true;
  } catch {
    return false;
  }
}

export function workspaceTabs(customer: CustomerRecord, layout: WorkspaceLayout) {
  const counts: Record<WorkspaceTab, number | undefined> = {
    overview: undefined,
    call: 0, sms: 0, task: 0, note: 0, system: 0,
    deals: customer.deals.filter((d) => d.status === 'open').length,
    invoices: customer.invoices.length,
    tickets: customer.tickets.filter((t) => t.status !== 'resolved').length,
    files: customer.attachments.length,
  };
  for (const activity of customer.activities) {
    const type = interactionType(activity.type);
    if (type) counts[type] = (counts[type] ?? 0) + 1;
  }
  return layout.order.filter(id => !layout.hidden.includes(id)).map(id => ({
    id, label: tabLabels[id], count: layout.showCounts ? counts[id] : undefined,
  }));
}
