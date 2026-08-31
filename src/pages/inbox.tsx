import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import {
  ArrowLeft, Bot, Check, CheckCheck, ChevronDown, CircleAlert, CircleCheck, Clock3,
  Inbox, LifeBuoy, LoaderCircle, Menu, MessageCircle, MoreHorizontal, PanelLeftClose,
  PanelLeftOpen, Paperclip, RefreshCw, Search, Send, Settings, ShieldCheck, Sparkles,
  Wifi, X,
} from 'lucide-react';
import {
  getGetSupportOverviewQueryKey, getListSupportConversationsQueryKey,
  getListSupportMessagesQueryKey, useGetSupportOverview, useListSupportConversations,
  useListSupportMessages, useSendSupportMessage, useSyncTelegramUpdates,
  useUpdateSupportConversation, useHealthCheck,
} from '@workspace/api-client-react';
import type { SupportConversation, SupportConversationStatus, SupportMessage } from '@workspace/api-client-react';

type Status = 'all' | 'open' | 'pending' | 'resolved';
const cn = (...values: Array<string | false | null | undefined>) => values.filter(Boolean).join(' ');
const formatTime = (value?: string | null) => {
  if (!value) return 'Not synced yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};
const formatLongTime = (value?: string | null) => {
  if (!value) return 'Never';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};

function StatusPill({ status }: { status: SupportConversationStatus | Status }) {
  const labels = { open: 'Open', pending: 'Pending', resolved: 'Resolved', all: 'All conversations' };
  return <span data-testid={`status-pill-${status}`} className={cn('status-pill', `status-${status}`)}><span className="status-dot" />{labels[status]}</span>;
}
function Avatar({ initials, active = false }: { initials: string; active?: boolean }) {
  return <div className={cn('avatar', active && 'avatar-active')} data-testid={`avatar-${initials}`}>{initials.slice(0, 2).toUpperCase()}</div>;
}

function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  return <>
    {mobileOpen && <button aria-label="Close navigation" data-testid="button-close-navigation" className="mobile-scrim" onClick={onClose} />}
    <aside className={cn('sidebar', collapsed && 'sidebar-collapsed', mobileOpen && 'sidebar-mobile-open')}>
      <div className="sidebar-top">
        <Link href="/inbox" className="brand-link" data-testid="link-home">
          <span className="brand-mark"><MessageCircle size={19} strokeWidth={2.5} /></span>
          {!collapsed && <span className="brand-word">relay<span>.</span></span>}
        </Link>
        <button className="icon-button sidebar-collapse" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} data-testid="button-toggle-sidebar">{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button>
      </div>
      <div className="workspace-chip">
        <span className="workspace-avatar"><Bot size={15} /></span>
        {!collapsed && <span className="workspace-copy"><strong>Support workspace</strong><small>Telegram channel</small></span>}
        {!collapsed && <ChevronDown size={14} className="workspace-chevron" />}
      </div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        <p className={cn('nav-label', collapsed && 'sr-only')}>Workspace</p>
        <Link href="/inbox" onClick={onClose} className={cn('nav-item', location === '/inbox' && 'nav-item-active')} data-testid="link-inbox">
          <Inbox size={18} />
          <span className={cn(collapsed && 'sr-only')}>Inbox</span>
          {!collapsed && <span className="nav-count">Live</span>}
        </Link>
        <Link href="/inbox/settings" onClick={onClose} className={cn('nav-item', location === '/inbox/settings' && 'nav-item-active')} data-testid="link-settings">
          <Settings size={18} />
          <span className={cn(collapsed && 'sr-only')}>Settings</span>
        </Link>
      </nav>
      <div className="sidebar-bottom">
        {!collapsed && <div className="operator-card"><div className="operator-avatar">OP</div><div><strong>Operator</strong><small>On duty</small></div><span className="online-dot" /></div>}
        <div className="sidebar-footer"><ShieldCheck size={14} /><span className={cn(collapsed && 'sr-only')}>Private support console</span></div>
      </div>
    </aside>
  </>;
}
function Topbar({ onMenu }: { onMenu: () => void }) {
  const [location] = useLocation();
  const health = useHealthCheck();
  const healthLabel = health.isLoading ? 'Checking connection' : health.isError ? 'Service unavailable' : 'Telegram connected';
  return <header className="topbar">
    <button className="mobile-menu icon-button" onClick={onMenu} aria-label="Open navigation" data-testid="button-open-navigation"><Menu size={20} /></button>
    <div className="crumbs">
      <span className="crumb-muted">Workspace</span>
      <span className="crumb-slash">/</span>
      <strong>{location === '/inbox/settings' ? 'Settings' : 'Inbox'}</strong>
    </div>
    <div className="topbar-actions">
      <div className={cn('connection-state', health.isError && 'connection-error')}><span className="live-pulse" /> {healthLabel}</div>
      <button className="icon-button" aria-label="Help center" data-testid="button-help"><LifeBuoy size={18} /></button>
      <div className="top-avatar">OP</div>
    </div>
  </header>;
}
function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return <div className="app-noise app-shell"><Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} /><div className="main-shell"><Topbar onMenu={() => setMobileOpen(true)} />{children}</div></div>;
}

function StatCard({ label, value, detail, icon: Icon, tone }: { label: string; value: string | number; detail: string; icon: typeof Inbox; tone: string }) {
  return <div className="stat-card rise-in" data-testid={`stat-${label.toLowerCase().replaceAll(' ', '-')}`}><div className={cn('stat-icon', tone)}><Icon size={17} /></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>;
}
function StatSkeleton() {
  return <div className="stat-card"><div className="skeleton skeleton-icon" /><div className="skeleton skeleton-line short" /><div className="skeleton skeleton-number" /><div className="skeleton skeleton-line" /></div>;
}
function ErrorPanel({ label, onRetry }: { label: string; onRetry: () => void }) {
  return <div className="state-panel error-panel" data-testid="state-error"><div className="state-icon error-icon"><CircleAlert size={21} /></div><strong>Couldn’t load {label}</strong><p>There was a problem reaching the support service.</p><button className="button button-secondary" onClick={onRetry} data-testid="button-retry"><RefreshCw size={15} /> Try again</button></div>;
}
function ConversationRow({ conversation, selected, onSelect }: { conversation: SupportConversation; selected: boolean; onSelect: () => void }) {
  return <button onClick={onSelect} className={cn('conversation-row', selected && 'conversation-row-selected')} data-testid={`conversation-${conversation.id}`}><Avatar initials={conversation.initials} active={selected} /><div className="conversation-main"><div className="conversation-name-line"><strong>{conversation.displayName}</strong><time>{formatTime(conversation.lastMessageAt)}</time></div><div className="conversation-handle">{conversation.username ? `@${conversation.username}` : `Telegram chat ${conversation.telegramChatId}`}</div><div className="conversation-preview">{conversation.lastMessageText || 'No messages yet'}</div></div>{conversation.unreadCount > 0 && <span className="unread-badge" data-testid={`unread-count-${conversation.id}`}>{conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}</span>}</button>;
}
function ConversationList({ conversations, selectedId, onSelect, activeStatus, onStatus, search, onSearch, isLoading, isError, onRetry }: { conversations: SupportConversation[]; selectedId: string | null; onSelect: (id: string) => void; activeStatus: Status; onStatus: (status: Status) => void; search: string; onSearch: (value: string) => void; isLoading: boolean; isError: boolean; onRetry: () => void }) {
  const filters: Array<{ label: string; value: Status }> = [{ label: 'All', value: 'all' }, { label: 'Open', value: 'open' }, { label: 'Pending', value: 'pending' }, { label: 'Resolved', value: 'resolved' }];
  return <section className="inbox-list-panel"><div className="list-header"><div><h2>Conversations</h2><p>Keep every reply moving</p></div><button className="icon-button" aria-label="More conversation options" data-testid="button-conversation-options"><MoreHorizontal size={19} /></button></div><div className="search-wrap"><Search size={16} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search people or messages" aria-label="Search conversations" data-testid="input-search-conversations" />{search && <button className="clear-search" onClick={() => onSearch('')} aria-label="Clear search" data-testid="button-clear-search"><X size={14} /></button>}</div><div className="filter-tabs" role="tablist">{filters.map((filter) => <button key={filter.value} role="tab" aria-selected={activeStatus === filter.value} className={cn('filter-tab', activeStatus === filter.value && 'filter-tab-active')} onClick={() => onStatus(filter.value)} data-testid={`filter-${filter.value}`}>{filter.label}</button>)}</div><div className="conversation-list scroll-thin">{isLoading ? Array.from({ length: 5 }).map((_, index) => <div className="conversation-skeleton" key={index}><div className="skeleton skeleton-avatar" /><div className="skeleton-copy"><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line short" /><div className="skeleton skeleton-line" /></div></div>) : isError ? <ErrorPanel label="conversations" onRetry={onRetry} /> : conversations.length === 0 ? <div className="empty-list" data-testid="state-empty-conversations"><div className="empty-list-icon"><Search size={19} /></div><strong>No conversations here</strong><p>{search ? 'Try a different name or message.' : 'New Telegram messages will appear in this view.'}</p>{search && <button className="button button-ghost" onClick={() => onSearch('')} data-testid="button-reset-search">Clear search</button>}</div> : conversations.map((conversation) => <ConversationRow key={conversation.id} conversation={conversation} selected={selectedId === conversation.id} onSelect={() => onSelect(conversation.id)} />)}</div></section>;
}
function MessageBubble({ message }: { message: SupportMessage }) {
  const outbound = message.direction === 'outbound';
  return <div className={cn('message-line', outbound && 'message-line-outbound')} data-testid={`message-${message.id}`}><div className={cn('message-bubble', outbound ? 'message-outbound' : 'message-inbound')}><p>{message.text}</p><div className="message-meta"><time>{formatTime(message.sentAt)}</time>{outbound && (message.status === 'failed' ? <span className="message-failed">Failed</span> : message.status === 'sent' ? <CheckCheck size={13} /> : <Clock3 size={12} />)}</div></div></div>;
}
function Composer({ conversationId, onSent }: { conversationId: string; onSent: () => void }) {
  const [text, setText] = useState('');
  const sendMessage = useSendSupportMessage();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = text.trim().length > 0 && text.trim().length <= 4096 && !sendMessage.isPending;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSend) return;
    sendMessage.mutate({ conversationId, data: { text: text.trim() } }, { onSuccess: () => { setText(''); onSent(); inputRef.current?.focus(); } });
  };
  return <form className="composer" onSubmit={submit}><div className="composer-top"><textarea ref={inputRef} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submit(event); } }} placeholder="Write a thoughtful reply…" aria-label="Reply message" rows={1} data-testid="input-reply" /><button type="button" className="composer-tool" aria-label="Attach a file" data-testid="button-attach"><Paperclip size={18} /></button></div><div className="composer-bottom"><span className={cn('composer-hint', text.length > 4096 && 'hint-error')}>{sendMessage.isError ? 'Message could not be sent. Try again.' : 'Enter to send · Shift + Enter for a new line'}<span className="character-count">{text.length}/4096</span></span><button type="submit" className="send-button" disabled={!canSend} aria-label="Send reply" data-testid="button-send-reply">{sendMessage.isPending ? <LoaderCircle size={17} className="spin" /> : <Send size={17} />}<span>{sendMessage.isPending ? 'Sending' : 'Send reply'}</span></button></div></form>;
}
function ConversationDetail({ conversation, onBack, onChanged }: { conversation: SupportConversation | undefined; onBack: () => void; onChanged: () => void }) {
  const queryClient = useQueryClient();
  const updateStatus = useUpdateSupportConversation();
  const messagesQuery = useListSupportMessages(conversation?.id ?? '', { query: { enabled: !!conversation?.id, queryKey: getListSupportMessagesQueryKey(conversation?.id ?? '') } });
  const messages = useMemo(() => messagesQuery.data ?? [], [messagesQuery.data]);
  const [statusMenu, setStatusMenu] = useState(false);
  if (!conversation) return <section className="detail-panel detail-empty"><div className="detail-empty-art"><MessageCircle size={34} /></div><h2>Choose a conversation</h2><p>Select a customer from the queue to read the thread and respond.</p></section>;
  const changeStatus = (status: SupportConversationStatus) => { setStatusMenu(false); if (status === conversation.status) return; updateStatus.mutate({ conversationId: conversation.id, data: { status } }, { onSuccess: onChanged }); };
  return <section className="detail-panel"><div className="detail-header"><button className="mobile-back icon-button" onClick={onBack} aria-label="Back to conversations" data-testid="button-back-conversations"><ArrowLeft size={18} /></button><Avatar initials={conversation.initials} active /><div className="detail-person"><h2 data-testid="text-selected-name">{conversation.displayName}</h2><span>{conversation.username ? `@${conversation.username}` : `Telegram chat ${conversation.telegramChatId}`}</span></div><div className="detail-actions"><div className="status-menu-wrap"><button className={cn('status-control', updateStatus.isPending && 'is-loading')} onClick={() => setStatusMenu(!statusMenu)} aria-label="Change conversation status" data-testid="button-change-status"><StatusPill status={conversation.status} /><ChevronDown size={14} /></button>{statusMenu && <div className="status-menu" data-testid="menu-status"><button onClick={() => changeStatus('open')} data-testid="status-option-open"><span className="status-dot status-dot-open" />Open</button><button onClick={() => changeStatus('pending')} data-testid="status-option-pending"><span className="status-dot status-dot-pending" />Pending</button><button onClick={() => changeStatus('resolved')} data-testid="status-option-resolved"><span className="status-dot status-dot-resolved" />Resolved</button></div>}</div><button className="icon-button" aria-label="More thread options" data-testid="button-thread-options"><MoreHorizontal size={19} /></button></div></div><div className="thread-meta"><span>Telegram user</span><span className="thread-meta-separator" /><span>{conversation.messageCount} {conversation.messageCount === 1 ? 'message' : 'messages'}</span><span className="thread-meta-spacer" /></div><div className="messages scroll-thin">{messagesQuery.isLoading ? <div className="message-loading"><div className="skeleton message-skeleton wide" /><div className="skeleton message-skeleton narrow" /><div className="skeleton message-skeleton medium" /></div> : messagesQuery.isError ? <ErrorPanel label="messages" onRetry={() => messagesQuery.refetch()} /> : messages.length === 0 ? <div className="empty-thread"><div className="empty-thread-icon"><Sparkles size={18} /></div><strong>Start the conversation</strong><p>Your reply will be sent directly through Telegram.</p></div> : <>{messages.map((message) => <MessageBubble key={message.id} message={message} />)}<div className="end-marker"><span>End of conversation</span></div></>}</div><Composer conversationId={conversation.id} onSent={() => { queryClient.invalidateQueries({ queryKey: getListSupportMessagesQueryKey(conversation.id) }); queryClient.invalidateQueries({ queryKey: getListSupportConversationsQueryKey() }); queryClient.invalidateQueries({ queryKey: getGetSupportOverviewQueryKey() }); onChanged(); }} /></section>;
}

function InboxPage() {
  const queryClient = useQueryClient();
  const overviewQuery = useGetSupportOverview();
  const [status, setStatus] = useState<Status>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileDetail, setMobileDetail] = useState(false);
  const sync = useSyncTelegramUpdates();
  const params = useMemo(() => ({ status: status === 'all' ? undefined : status, search: search.trim() || undefined }), [status, search]);
  const conversationQuery = useListSupportConversations(params);
  const conversations = useMemo(() => conversationQuery.data ?? [], [conversationQuery.data]);
  const selected = conversations.find((conversation) => conversation.id === selectedId);
  useEffect(() => { if (!selectedId && conversations[0]) setSelectedId(conversations[0].id); else if (selectedId && !selected && conversations[0]) setSelectedId(conversations[0].id); }, [conversations, selectedId, selected]);
  const refresh = () => { queryClient.invalidateQueries({ queryKey: getListSupportConversationsQueryKey(params) }); queryClient.invalidateQueries({ queryKey: getGetSupportOverviewQueryKey() }); };
  return <main className="page-content inbox-page"><div className="page-heading"><div><p className="eyebrow">Operator console <span className="eyebrow-line" /></p><h1>Good morning, operator.</h1><p className="page-subtitle">A clear queue makes better support.</p></div><button className="button button-primary sync-button" onClick={() => sync.mutate(undefined, { onSuccess: refresh })} disabled={sync.isPending} data-testid="button-sync"><RefreshCw size={16} className={cn(sync.isPending && 'spin')} />{sync.isPending ? 'Syncing Telegram' : 'Sync now'}</button></div>{sync.isSuccess && <div className="sync-banner" data-testid="status-sync-success"><CircleCheck size={16} /><span>Synced {sync.data.importedMessages} new messages across {sync.data.updatedConversations} conversations.</span><button onClick={() => sync.reset()} aria-label="Dismiss sync notice" data-testid="button-dismiss-sync"><X size={14} /></button></div>}{overviewQuery.isError ? <ErrorPanel label="overview" onRetry={() => overviewQuery.refetch()} /> : <div className="stats-grid">{overviewQuery.isLoading ? <>{[1, 2, 3, 4].map((item) => <StatSkeleton key={item} />)}</> : overviewQuery.data ? <><StatCard label="Active conversations" value={overviewQuery.data.activeConversations} detail={`${overviewQuery.data.openConversations} open right now`} icon={MessageCircle} tone="teal" /><StatCard label="Need attention" value={overviewQuery.data.pendingConversations} detail="Waiting for an operator" icon={Clock3} tone="amber" /><StatCard label="Messages today" value={overviewQuery.data.messagesToday} detail={`Last sync ${formatTime(overviewQuery.data.lastSyncAt)}`} icon={Send} tone="blue" /><StatCard label="Bot status" value={overviewQuery.data.isConnected ? 'Connected' : 'Offline'} detail={overviewQuery.data.botUsername ? `@${overviewQuery.data.botUsername}` : 'Telegram bot'} icon={Wifi} tone={overviewQuery.data.isConnected ? 'green' : 'red'} /></> : null}</div>}{sync.isError && <div className="sync-error" data-testid="status-sync-error"><CircleAlert size={15} /> Sync could not complete. <button onClick={() => sync.reset()} data-testid="button-dismiss-sync-error">Dismiss</button></div>}<div className={cn('workspace-grid', mobileDetail && 'mobile-show-detail')}><ConversationList conversations={conversations} selectedId={selectedId} onSelect={(id) => { setSelectedId(id); setMobileDetail(true); }} activeStatus={status} onStatus={setStatus} search={search} onSearch={setSearch} isLoading={conversationQuery.isLoading} isError={conversationQuery.isError} onRetry={() => conversationQuery.refetch()} /><ConversationDetail conversation={selected} onBack={() => setMobileDetail(false)} onChanged={refresh} /></div></main>;
}

function SettingsPage() {
  const overviewQuery = useGetSupportOverview();
  const sync = useSyncTelegramUpdates();
  const [sound, setSound] = useState(true);
  const [compact, setCompact] = useState(false);
  const bot = overviewQuery.data;
  return <main className="page-content settings-page"><div className="settings-heading"><p className="eyebrow">Workspace configuration <span className="eyebrow-line" /></p><h1>Settings</h1><p className="page-subtitle">Keep your connection healthy and your queue comfortable to work in.</p></div>{overviewQuery.isError ? <ErrorPanel label="settings" onRetry={() => overviewQuery.refetch()} /> : <div className="settings-layout"><section className="settings-section"><div className="section-heading"><div className="section-icon"><Bot size={18} /></div><div><h2>Bot connection</h2><p>Telegram account serving this support inbox.</p></div></div><div className="connection-card"><div className="connection-bot-mark"><MessageCircle size={25} /></div><div className="connection-bot-details"><strong>{overviewQuery.isLoading ? 'Loading bot details…' : bot?.botName || 'Telegram support bot'}</strong><span>{bot?.botUsername ? `@${bot.botUsername}` : 'Bot username unavailable'}</span><small>Bot ID {bot?.botId || '—'}</small></div><div className={cn('connection-badge', bot?.isConnected ? 'connected' : 'disconnected')}><span className="status-dot" />{bot?.isConnected ? 'Connected' : 'Offline'}</div></div><div className="setting-row"><div><strong>Telegram updates</strong><span>Pull the latest incoming messages into the inbox.</span></div><button className="button button-secondary" onClick={() => sync.mutate()} disabled={sync.isPending} data-testid="button-settings-sync">{sync.isPending ? <LoaderCircle size={15} className="spin" /> : <RefreshCw size={15} />}{sync.isPending ? 'Syncing' : 'Sync updates'}</button></div></section><section className="settings-section"><div className="section-heading"><div className="section-icon warm"><Settings size={18} /></div><div><h2>Inbox preferences</h2><p>Small details that help you stay in rhythm.</p></div></div><div className="setting-row"><div><strong>Reply sound</strong><span>Play a gentle cue when a new conversation arrives.</span></div><button className={cn('toggle', sound && 'toggle-on')} onClick={() => setSound(!sound)} role="switch" aria-checked={sound} data-testid="toggle-reply-sound"><span /></button></div><div className="setting-row"><div><strong>Compact conversation list</strong><span>Fit more of the queue on screen at once.</span></div><button className={cn('toggle', compact && 'toggle-on')} onClick={() => setCompact(!compact)} role="switch" aria-checked={compact} data-testid="toggle-compact-list"><span /></button></div></section><section className="settings-section security-section"><div className="section-heading"><div className="section-icon green"><ShieldCheck size={18} /></div><div><h2>Workspace health</h2><p>Connection details for your operator team.</p></div></div><div className="health-row"><span><Wifi size={16} /> API connection</span><strong className="health-good"><Check size={14} /> Healthy</strong></div><div className="health-row"><span><Clock3 size={16} /> Last Telegram sync</span><strong>{formatLongTime(bot?.lastSyncAt)}</strong></div><div className="privacy-note"><ShieldCheck size={16} /><span>Messages stay in your support workspace and are only sent to the Telegram chat you select.</span></div></section></div>}</main>;
}

export function InboxWrapper() {
  const [location] = useLocation();
  return (
    <AppShell>
      {location === '/inbox/settings' ? <SettingsPage /> : <InboxPage />}
    </AppShell>
  );
}
