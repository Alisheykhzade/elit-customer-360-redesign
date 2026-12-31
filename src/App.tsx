import { useRef, useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/AppShell/Sidebar';
import { TopBar } from './components/AppShell/TopBar';
import { CustomerHeader } from './components/CustomerHeader/CustomerHeader';
import { LayoutDialog } from './components/CustomerHeader/LayoutDialog';
import { isInteractionTab, isShortcutTab, loadLayout, saveLayout, type ShortcutTab, type WorkspaceTab } from './utils/workspaceTabs';
import { ProfileSidebar } from './components/ProfileSidebar/ProfileSidebar';
import { AiInsightBanner } from './components/AiInsightBanner/AiInsightBanner';
import { ActivityTimeline } from './components/ActivityTimeline/ActivityTimeline';
import { DealsPipeline } from './components/DealsPipeline/DealsPipeline';
import { OverviewTab } from './components/TabViews/OverviewTab';
import { InvoicesTab, TicketsTab, FilesTab } from './components/TabViews/SecondaryTabs';
import { InvoiceCreateView } from './components/Invoices/InvoiceCreateView';
import { CreationModals, type ModalType } from './components/Modals/CreationModals';
import { CompanyPicker } from './components/Modals/CompanyPicker';
import { COMPANY_DIRECTORY, INITIAL_CUSTOMERS, LIFECYCLE_STAGES, PIPELINE_STAGES, TASK_STATUSES } from './data/mockCustomers';
import type {
  AIInsight,
  ActivityItem,
  AttachmentItem,
  CustomerRecord,
  Deal,
  InvoiceItem,
  RecordKind,
  TicketItem,
} from './types/crm';
import { formatRial, toPersianDigits } from './utils/format';

function nowPersianTime(): string {
  const now = new Date();
  return toPersianDigits(
    `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  );
}

function makeSystemEvent(title: string, body?: string): ActivityItem {
  return {
    id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'system',
    dateGroup: 'امروز · ۳۰ آذر ۱۴۰۵',
    time: nowPersianTime(),
    title,
    body,
    actor: 'علی شیخ‌زاده',
  };
}

export function App() {
  const [customers, setCustomers] = useState<Record<string, CustomerRecord>>(INITIAL_CUSTOMERS);
  const [activeId, setActiveId] = useState<string>('person-movagher');
  const [layout, setLayout] = useState(loadLayout);
  const [editingLayout, setEditingLayout] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const defaultActiveTab = (currentLayout: typeof layout): WorkspaceTab | null => {
    if (currentLayout.startWithNoTab) return null;
    return !currentLayout.hidden.includes('overview')
      ? 'overview'
      : currentLayout.order.find((t) => !currentLayout.hidden.includes(t)) ?? null;
  };
  const [activeTab, setActiveTab] = useState<WorkspaceTab | null>(() => defaultActiveTab(layout));
  const [creatingInvoice, setCreatingInvoice] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Modals
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [showCompanies, setShowCompanies] = useState(false);
  const [modalPrefill, setModalPrefill] = useState('');

  // AI & Call state
  const [generatingAi, setGeneratingAi] = useState(false);
  const [callCustomerId, setCallCustomerId] = useState<string | null>(null);
  const isCallActive = callCustomerId !== null;
  const [callSeconds, setCallSeconds] = useState(0);

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!isCallActive) return;
    const interval = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isCallActive]);

  const allCustomers = Object.values(customers);
  const companies = [
    ...allCustomers
      .filter((item) => item.kind === 'company')
      .map(({ id, name, fields }) => ({
        id, name, hasProfile: true, industry: fields.find((field) => field.key === 'industry')?.value,
      })),
    ...COMPANY_DIRECTORY,
  ];
  const record = customers[activeId];
  // Keep the first relationship as the default for invoices and deals.
  const customer: CustomerRecord = record.kind === 'person'
    ? {
        ...record,
        companyName: companies.find((c) => c.id === record.relatedCompanyIds?.[0])?.name,
      }
    : {
        ...record,
        linkedContacts: [
          ...allCustomers
            .filter((c) => c.relatedCompanyIds?.includes(activeId))
            .map((c) => ({
              id: c.id, recordId: c.id, name: c.name, phone: c.phone,
              role: c.subtitle ?? '',
            })),
          ...(record.linkedContacts ?? []),
        ],
      };

  const updateCurrentCustomer = (updater: (prev: CustomerRecord) => CustomerRecord) => {
    setCustomers((prev) => ({
      ...prev,
      [activeId]: updater(prev[activeId]),
    }));
  };

  const openModal = (modal: ModalType, prefill = '') => {
    setModalPrefill(prefill);
    setActiveModal(modal);
  };

  const handleSwitchCustomer = (id: string) => {
    if (!customers[id]) return;
    setActiveId(id);
    setActiveTab(defaultActiveTab(layout));
    setCreatingInvoice(false);
    setGeneratingAi(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveCompanies = (ids: string[]) => {
    const names = ids.map((id) => companies.find((c) => c.id === id)?.name).join('، ');
    const event = makeSystemEvent(
      ids.length ? 'شرکت‌های مرتبط به‌روزرسانی شدند' : 'ارتباط با شرکت‌ها حذف شد',
      names
    );
    updateCurrentCustomer((prev) => ({
      ...prev,
      relatedCompanyIds: ids,
      activities: [event, ...prev.activities],
    }));
    setShowCompanies(false);
    showToast('شرکت‌های مرتبط ذخیره شدند');
  };

  const handleSelectEntity = (kind: RecordKind) => {
    const match = allCustomers.find((c) => c.kind === kind);
    if (match) handleSwitchCustomer(match.id);
  };

  const handleStartCall = () => {
    if (callCustomerId) {
      showToast(`تماس با ${customers[callCustomerId].name} در جریان است`);
      return;
    }
    setCallCustomerId(activeId);
    setCallSeconds(0);
    showToast(`تماس با ${customer.name} برقرار شد`);
  };

  const handleEndCall = () => {
    if (!callCustomerId) return;
    const mins = Math.floor(callSeconds / 60).toString().padStart(2, '0');
    const secs = (callSeconds % 60).toString().padStart(2, '0');
    const duration = toPersianDigits(`${mins}:${secs}`);
    const time = nowPersianTime();

    const newCall: ActivityItem = {
      id: `call-${Date.now()}`,
      type: 'call',
      dateGroup: 'امروز · ۳۰ آذر ۱۴۰۵',
      time,
      title: 'تماس خروجی · پایان‌یافته',
      actor: 'علی شیخ‌زاده',
      callDirection: 'outbound',
      callOutcome: 'answered',
      callDuration: duration,
      phoneNumber: customers[callCustomerId].phone,
    };

    setCustomers(prev => ({
      ...prev,
      [callCustomerId]: {
        ...prev[callCustomerId],
        activities: [newCall, ...prev[callCustomerId].activities],
      },
    }));
    setCallCustomerId(null);
    setCallSeconds(0);
    showToast(`تماس (${duration}) در تاریخچه ثبت شد`);
  };

  const handleGenerateAi = () => {
    setGeneratingAi(true);
    setTimeout(() => {
      updateCurrentCustomer((prev) => ({
        ...prev,
        aiInsight: prev.pendingAiInsight,
      }));
      setGeneratingAi(false);
      showToast('تحلیل هوشمند مشتری به‌روزرسانی شد');
    }, 850);
  };

  const handleExecuteAiAction = (action: AIInsight['nextAction']) => {
    if (action.actionType === 'call') {
      handleStartCall();
      return;
    }
    openModal(action.actionType === 'sms' ? 'sms' : 'task', action.prefillText);
  };

  const appendActivity = (item: ActivityItem, toastMsg: string) => {
    updateCurrentCustomer((prev) => ({
      ...prev,
      activities: [item, ...prev.activities],
    }));
    showToast(toastMsg);
  };

  const handleChangeTaskStatus = (activityId: string, statusId: string) => {
    const target = customer.activities.find((a) => a.id === activityId);
    const nextStatus = TASK_STATUSES.find((s) => s.id === statusId);
    if (!target || !nextStatus || target.taskStatusId === statusId) return;

    const sysEvent = makeSystemEvent(
      `وضعیت کار «${target.title}» تغییر کرد`,
      `وضعیت جدید: ${nextStatus.label}`
    );

    updateCurrentCustomer((prev) => ({
      ...prev,
      activities: [
        sysEvent,
        ...prev.activities.map((a) =>
          a.id === activityId
            ? {
                ...a,
                taskStatusId: nextStatus.id,
                statusLabel: nextStatus.label,
                statusTone: nextStatus.tone,
              }
            : a
        ),
      ],
    }));
    showToast(`وضعیت کار به «${nextStatus.label}» تغییر کرد`);
  };

  // Deals lifecycle (also logged as system activities!)
  const handleMoveDealStage = (dealId: string, stageId: string) => {
    const stage = PIPELINE_STAGES.find((s) => s.id === stageId);
    const deal = customer.deals.find((d) => d.id === dealId);
    if (!stage || !deal) return;
    const sysEvent = makeSystemEvent(
      `مرحله فرصت «${deal.title}» تغییر کرد`,
      `مرحله جدید: ${stage.label} (${toPersianDigits(stage.probability)}٪)`
    );
    updateCurrentCustomer((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId ? { ...d, stageId, status: 'open', updatedAt: 'هم‌اکنون' } : d
      ),
      activities: [sysEvent, ...prev.activities],
    }));
    showToast(`مرحله به «${stage.shortLabel} (${toPersianDigits(stage.probability)}٪)» تغییر کرد`);
  };

  const handleChangeDealStatus = (dealId: string, status: Deal['status']) => {
    const deal = customer.deals.find((d) => d.id === dealId);
    if (!deal) return;
    const statusText = status === 'won' ? 'موفق' : status === 'lost' ? 'ناموفق' : 'باز';
    const sysEvent = makeSystemEvent(`وضعیت فرصت «${deal.title}» به «${statusText}» تغییر کرد`);
    updateCurrentCustomer((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId ? { ...d, status, updatedAt: 'هم‌اکنون' } : d
      ),
      activities: [sysEvent, ...prev.activities],
    }));
    showToast(
      status === 'won'
        ? 'فرصت با وضعیت موفق بسته شد'
        : status === 'lost'
          ? 'فرصت به وضعیت ناموفق تغییر کرد'
          : 'فرصت بازگشایی شد'
    );
  };

  const handleCreateDeal = (deal: Deal) => {
    const sysEvent = makeSystemEvent(`فرصت فروش «${deal.title}» ایجاد شد`);
    updateCurrentCustomer((prev) => ({
      ...prev,
      deals: [deal, ...prev.deals],
      activities: [sysEvent, ...prev.activities],
    }));
    setActiveTab('deals');
    showToast(`فرصت «${deal.title}» ایجاد شد`);
  };

  // Invoices lifecycle (create + mark paid / pending / promote)
  const handleCreateInvoice = (invoice: InvoiceItem) => {
    const time = nowPersianTime();
    updateCurrentCustomer((prev) => ({
      ...prev,
      invoices: [invoice, ...prev.invoices],
      activities: [
        {
          id: `act-inv-${Date.now()}`,
          type: 'invoice',
          dateGroup: 'امروز · ۳۰ آذر ۱۴۰۵',
          time,
          title: `${invoice.status === 'draft' ? 'پیش‌فاکتور' : 'فاکتور'} #${invoice.code} صادر شد`,
          body: invoice.title,
          actor: 'علی شیخ‌زاده',
          amount: invoice.amount,
          statusLabel: invoice.status === 'draft' ? 'پیش‌فاکتور' : 'در انتظار پرداخت',
          statusTone: invoice.status === 'draft' ? 'neutral' : 'warning',
        },
        ...prev.activities,
      ],
    }));
    setCreatingInvoice(false);
    setActiveTab('invoices');
    showToast(`فاکتور ${invoice.code} ذخیره شد`);
  };

  const handleChangeInvoiceStatus = (invoiceId: string, status: InvoiceItem['status']) => {
    const inv = customer.invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    const time = nowPersianTime();
    const title =
      status === 'paid'
        ? `پرداخت فاکتور #${inv.code} ثبت شد`
        : status === 'pending' && inv.status === 'draft'
          ? `پیش‌فاکتور #${inv.code} به فاکتور تبدیل شد`
          : `وضعیت فاکتور #${inv.code} به در انتظار پرداخت بازگشت`;

    const event: ActivityItem = {
      id: `act-inv-st-${Date.now()}`,
      type: 'invoice',
      dateGroup: 'امروز · ۳۰ آذر ۱۴۰۵',
      time,
      title,
      body: `${inv.title} · ${formatRial(inv.amount)}`,
      actor: 'علی شیخ‌زاده',
      amount: inv.amount,
      statusLabel: status === 'paid' ? 'پرداخت‌شده' : 'در انتظار پرداخت',
      statusTone: status === 'paid' ? 'success' : 'warning',
    };

    updateCurrentCustomer((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) => (i.id === invoiceId ? { ...i, status } : i)),
      activities: [event, ...prev.activities],
    }));
    showToast(title);
  };

  // Tickets lifecycle (create + close / reopen)
  const handleCreateTicket = (ticket: TicketItem) => {
    const time = nowPersianTime();
    updateCurrentCustomer((prev) => ({
      ...prev,
      tickets: [ticket, ...prev.tickets],
      activities: [
        {
          id: `act-tkt-${Date.now()}`,
          type: 'ticket',
          dateGroup: 'امروز · ۳۰ آذر ۱۴۰۵',
          time,
          title: `تیکت #${ticket.code} ثبت شد`,
          body: ticket.subject,
          actor: 'علی شیخ‌زاده',
          statusLabel: 'باز',
          statusTone: 'danger',
        },
        ...prev.activities,
      ],
    }));
    setActiveTab('tickets');
    showToast(`تیکت ${ticket.code} ثبت شد`);
  };

  const handleChangeTicketStatus = (ticketId: string, status: TicketItem['status']) => {
    const tkt = customer.tickets.find((t) => t.id === ticketId);
    if (!tkt) return;
    const time = nowPersianTime();
    const isResolved = status === 'resolved';
    const title = isResolved
      ? `تیکت #${tkt.code} بسته شد`
      : `تیکت #${tkt.code} مجدداً بازگشایی شد`;

    const event: ActivityItem = {
      id: `act-tkt-st-${Date.now()}`,
      type: 'ticket',
      dateGroup: 'امروز · ۳۰ آذر ۱۴۰۵',
      time,
      title,
      body: tkt.subject,
      actor: 'علی شیخ‌زاده',
      statusLabel: isResolved ? 'حل‌شده' : 'باز',
      statusTone: isResolved ? 'success' : 'danger',
    };

    updateCurrentCustomer((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status,
              updatedAt: 'هم‌اکنون',
              responseMinutes: isResolved ? undefined : 240,
            }
          : t
      ),
      activities: [event, ...prev.activities],
    }));
    showToast(title);
  };

  // Attachments (add + delete with system log)
  const handleAddAttachment = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const type: AttachmentItem['type'] = ['png', 'jpg', 'jpeg', 'webp'].includes(ext)
      ? 'image'
      : ext === 'pdf'
        ? 'pdf'
        : 'doc';
    const kb = Math.max(12, Math.round(file.size / 1024));
    const objectUrl = URL.createObjectURL(file);

    const att: AttachmentItem = {
      id: `att-${Date.now()}`,
      name: file.name,
      size:
        kb >= 1024
          ? `${toPersianDigits((kb / 1024).toFixed(1))} مگابایت`
          : `${toPersianDigits(kb)} کیلوبایت`,
      type,
      uploadedAt: 'هم‌اکنون',
      uploadedBy: 'علی شیخ‌زاده',
      previewUrl: objectUrl,
    };
    const sysEvent = makeSystemEvent(`فایل «${att.name}» به پرونده پیوست شد`);
    updateCurrentCustomer((prev) => ({
      ...prev,
      attachments: [att, ...prev.attachments],
      activities: [sysEvent, ...prev.activities],
    }));
    showToast(`فایل «${att.name}» آپلود شد`);
  };

  const handleDeleteAttachment = (attachmentId: string) => {
    const target = customer.attachments.find((a) => a.id === attachmentId);
    if (!target) return;
    const sysEvent = makeSystemEvent(`پیوست «${target.name}» حذف شد`);
    updateCurrentCustomer((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((a) => a.id !== attachmentId),
      activities: [sysEvent, ...prev.activities],
    }));
    showToast(`فایل «${target.name}» حذف شد`);
  };

  // Profile field & owner edits (all logged in فعالیت‌های سیستمی!)
  const handleUpdateSingleField = (key: string, value: string) => {
    const field = customer.fields.find((f) => f.key === key);
    if (!field || field.value === value) return;
    const sysEvent = makeSystemEvent(
      `فیلد «${field.label}» ویرایش شد`,
      `از «${field.value}» به «${value}»`
    );
    updateCurrentCustomer((prev) => ({
      ...prev,
      name: key === 'fullName' || key === 'companyName' ? value : prev.name,
      phone: key === 'phone' ? value : prev.phone,
      fields: prev.fields.map((f) => (f.key === key ? { ...f, value } : f)),
      activities: [sysEvent, ...prev.activities],
    }));
    showToast(`فیلد «${field.label}» به‌روزرسانی شد`);
  };

  const handleChangeOwner = (owner: string) => {
    if (owner === customer.owner) return;
    const sysEvent = makeSystemEvent(
      `مسئول پرونده تغییر کرد`,
      `ارجاع از «${customer.owner}» به «${owner}»`
    );
    updateCurrentCustomer((prev) => ({
      ...prev,
      owner,
      activities: [sysEvent, ...prev.activities],
    }));
    showToast(`مسئول پرونده به ${owner} تغییر کرد`);
  };

  const handleChangeLifecycle = (stageId: string) => {
    const nextStage = LIFECYCLE_STAGES.find((s) => s.id === stageId);
    if (!nextStage || nextStage.label === customer.statusLabel) return;

    const sysEvent = makeSystemEvent(
      'وضعیت پرونده تغییر کرد',
      `از «${customer.statusLabel}» به «${nextStage.label}»`
    );

    updateCurrentCustomer((prev) => ({
      ...prev,
      statusLabel: nextStage.label,
      statusTone: nextStage.tone,
      fields: prev.fields.map((f) =>
        f.key === 'status' ? { ...f, value: nextStage.label } : f
      ),
      activities: [sysEvent, ...prev.activities],
    }));
    showToast(`وضعیت پرونده به «${nextStage.label}» تغییر کرد`);
  };

  const handleSaveCustomerModalEdits = (updates: Record<string, string>, owner: string) => {
    const changedLabels: string[] = [];
    for (const f of customer.fields) {
      if (updates[f.key] !== undefined && updates[f.key].trim() && updates[f.key].trim() !== f.value) {
        changedLabels.push(f.label);
      }
    }
    if (owner !== customer.owner) changedLabels.push('مسئول پرونده');
    if (changedLabels.length === 0) return;

    const sysEvent = makeSystemEvent(
      'اطلاعات پرونده ویرایش شد',
      `فیلدهای به‌روزشده: ${changedLabels.join('، ')}`
    );

    updateCurrentCustomer((prev) => ({
      ...prev,
      owner,
      name: updates.fullName?.trim() || updates.companyName?.trim() || prev.name,
      phone: updates.phone?.trim() || prev.phone,
      fields: prev.fields.map((f) =>
        updates[f.key]?.trim() ? { ...f, value: updates[f.key].trim() } : f
      ),
      activities: [sysEvent, ...prev.activities],
    }));
    showToast('اطلاعات پرونده ذخیره شد');
  };

  const handleAddTag = (tag: string) => {
    const sysEvent = makeSystemEvent(`برچسب «${tag}» به پرونده اضافه شد`);
    updateCurrentCustomer((prev) => ({
      ...prev,
      tags: [...prev.tags, tag],
      activities: [sysEvent, ...prev.activities],
    }));
  };

  const handleRemoveTag = (tag: string) => {
    const sysEvent = makeSystemEvent(`برچسب «${tag}» از پرونده حذف شد`);
    updateCurrentCustomer((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
      activities: [sysEvent, ...prev.activities],
    }));
  };

  const editLayout = () => setEditingLayout(true);
  const createActions: Record<ShortcutTab, () => void> = {
    task: () => openModal('task'),
    note: () => openModal('note'),
    deals: () => openModal('deal'),
    invoices: () => setCreatingInvoice(true),
    tickets: () => openModal('ticket'),
    files: () => fileInput.current?.click(),
  };

  const contact = {
    name: customer.name,
    phone: customer.phone,
    inCall: callCustomerId === activeId,
    seconds: callSeconds,
    onCall: callCustomerId === activeId ? handleEndCall : handleStartCall,
    onMessage: () => openModal('sms'),
    onConference: () => showToast('لینک اتاق کنفرانس ایجاد شد'),
    onShowToast: showToast,
  };

  return (
    <div className="min-h-screen flex bg-white text-[#142033]">
      {/* Sticky Elit 247px Navigation Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        activeKind={customer.kind}
        onSelectEntity={handleSelectEntity}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
          recordKind={customer.kind}
          recordName={customer.name}
          isCreatingInvoice={creatingInvoice}
          onBackToRecord={() => setCreatingInvoice(false)}
          isCallActive={isCallActive}
          callSeconds={callSeconds}
          onToggleCall={() => (isCallActive ? handleEndCall() : handleStartCall())}
        />

        {creatingInvoice ? (
          /* Authentic Full-Page Elit Invoice Creator in Rials */
          <InvoiceCreateView
            customer={customer}
            onCancel={() => setCreatingInvoice(false)}
            onSave={handleCreateInvoice}
          />
        ) : (
          <div className="flex-1 flex flex-col lg:flex-row min-w-0">
            <main className="flex-1 min-w-0 flex flex-col bg-white">
              <CustomerHeader
                customer={customer}
                activeTab={activeTab}
                layout={layout}
                onEditLayout={editLayout}
                insight={layout.showInsight && (
                  <AiInsightBanner
                    key={customer.id}
                    insight={customer.aiInsight}
                    isGenerating={generatingAi}
                    onGenerate={handleGenerateAi}
                    onExecuteNextAction={handleExecuteAiAction}
                  />
                )}
                onTabChange={(tab) =>
                  setActiveTab(layout.startWithNoTab && activeTab === tab ? null : tab)
                }
                onOpenCompanies={() => setShowCompanies(true)}
                onChangeStatus={handleChangeLifecycle}
                contact={contact}
              />

              <div className="flex-1 px-6 lg:px-8 lg:max-[1320px]:px-4! pb-5">
                <div className="w-full space-y-4">
                  {activeTab === 'overview' && (
                    <OverviewTab
                      key={customer.id}
                      customer={customer}
                      hidden={layout.hidden}
                      onNavigate={setActiveTab}
                      onMessage={contact.onMessage}
                      onCreateTask={createActions.task}
                    />
                  )}

                  {isInteractionTab(activeTab) && (
                    <ActivityTimeline
                      key={`${customer.id}-${activeTab ?? 'idle'}`}
                      activeFilter={activeTab}
                      activities={customer.activities}
                      onOpenModal={openModal}
                      onChangeTaskStatus={handleChangeTaskStatus}
                    />
                  )}

                  {activeTab === 'deals' && (
                    <DealsPipeline
                      onCreate={createActions.deals}
                      deals={customer.deals}
                      onMoveStage={handleMoveDealStage}
                      onChangeStatus={handleChangeDealStatus}
                    />
                  )}

                  {activeTab === 'invoices' && (
                    <InvoicesTab
                      onCreate={createActions.invoices}
                      invoices={customer.invoices}
                      onChangeInvoiceStatus={handleChangeInvoiceStatus}
                    />
                  )}

                  {activeTab === 'tickets' && (
                    <TicketsTab
                      onCreate={createActions.tickets}
                      tickets={customer.tickets}
                      onChangeTicketStatus={handleChangeTicketStatus}
                    />
                  )}

                  {activeTab === 'files' && (
                    <FilesTab
                      onUpload={createActions.files}
                      attachments={customer.attachments}
                      onDeleteAttachment={handleDeleteAttachment}
                      onShowToast={showToast}
                    />
                  )}
                </div>
              </div>
            </main>

            <ProfileSidebar
              shortcuts={{
                items: layout.order.filter(isShortcutTab).filter(id => layout.shortcuts.includes(id) && !layout.hidden.includes(id)),
                onCreate: id => createActions[id](),
                onTogglePin: id => {
                  const pinned = layout.shortcuts.includes(id);
                  const next = {
                    ...layout,
                    shortcuts: pinned
                      ? layout.shortcuts.filter(item => item !== id)
                      : [...layout.shortcuts, id],
                  };
                  setLayout(next);
                  saveLayout(next);
                },
                onEditLayout: editLayout,
              }}
              contact={contact}
              customer={customer}
              onUpdateField={handleUpdateSingleField}
              onChangeOwner={handleChangeOwner}
              onAddTag={handleAddTag}
              onRemoveTag={handleRemoveTag}
              onSwitchCustomer={handleSwitchCustomer}
              onOpenEditModal={() => openModal('editCustomer')}
              onShowToast={showToast}
            />
          </div>
        )}
      </div>

      <input
        hidden
        ref={fileInput}
        type="file"
        onChange={event => {
          const file = event.currentTarget.files?.[0];
          if (file) handleAddAttachment(file);
          event.currentTarget.value = '';
        }}
      />

      {editingLayout && (
        <LayoutDialog
          layout={layout}
          onDismiss={() => setEditingLayout(false)}
          onApply={next => {
            const changedStartMode = next.startWithNoTab !== layout.startWithNoTab;
            setLayout(next);
            if (changedStartMode && next.startWithNoTab) {
              setActiveTab(null);
            } else if (!next.startWithNoTab && (!activeTab || next.hidden.includes(activeTab))) {
              setActiveTab(defaultActiveTab(next));
            } else if (activeTab && next.hidden.includes(activeTab)) {
              setActiveTab(defaultActiveTab(next));
            }
            setEditingLayout(false);
            showToast(saveLayout(next) ? 'چیدمان صفحه ذخیره شد' : 'ذخیره در مرورگر ممکن نبود. تغییرات موقتاً اعمال شد.');
          }}
        />
      )}

      {showCompanies && (
        <CompanyPicker
          customer={customer}
          companies={companies}
          selectedIds={customer.relatedCompanyIds ?? []}
          onClose={() => setShowCompanies(false)}
          onSave={handleSaveCompanies}
          onOpenRecord={(id) => {
            setShowCompanies(false);
            handleSwitchCustomer(id);
          }}
        />
      )}

      {/* Authentic Elit Creation & Edit Modals */}
      <CreationModals
        activeModal={activeModal}
        prefillText={modalPrefill}
        customer={customer}
        onClose={() => setActiveModal(null)}
        onCreateNote={(a) => appendActivity(a, 'یادداشت ذخیره شد')}
        onCreateTask={(a) => appendActivity(a, 'کار جدید ذخیره شد')}
        onSendSms={(a) => appendActivity(a, 'پیامک با موفقیت ارسال شد')}
        onCreateDeal={handleCreateDeal}
        onCreateTicket={handleCreateTicket}
        onSaveCustomerEdits={handleSaveCustomerModalEdits}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 start-5 z-50 px-4 py-2.5 rounded-[10px] bg-[#142033] text-white text-[12.5px] font-medium shadow-[0_8px_24px_rgba(20,32,51,0.18)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
