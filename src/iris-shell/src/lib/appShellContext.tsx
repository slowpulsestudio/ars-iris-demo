import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import type { AiContextItem } from './aiContext.js';
import { isRoleId, type RoleId } from './identityNav.js';
import { findPersona, type Persona } from './personas.js';
import { splitPersonaHash } from './router.js';

const IDENTITY_ROLE_STORAGE_KEY = 'ars.identity.role';
const PERSONA_STORAGE_KEY = 'ars.persona';

function readInitialIdentityRole(): RoleId {
  try {
    const raw = localStorage.getItem(IDENTITY_ROLE_STORAGE_KEY);
    return isRoleId(raw) ? raw : 'all';
  } catch {
    return 'all';
  }
}

function readInitialPersonaId(): string | null {
  if (typeof window !== 'undefined') {
    const { personaId } = splitPersonaHash(window.location.hash);
    if (personaId) return personaId;
  }
  try {
    const raw = localStorage.getItem(PERSONA_STORAGE_KEY);
    return findPersona(raw) ? raw : null;
  } catch {
    return null;
  }
}

export interface AppShellContextValue {
  aiOpen: boolean;
  /**
   * Full `useState` setter — accepts either a new boolean or a functional
   * updater `(prev) => next`. Prefer the updater form for toggles to avoid
   * dropping updates that land in the same tick.
   */
  setAiOpen: Dispatch<SetStateAction<boolean>>;
  /** Whether the global search / command palette (⌘K) is open. */
  searchOpen: boolean;
  /**
   * Full `useState` setter — accepts a boolean or a functional updater. The
   * updater form is preferred for the ⌘K toggle so rapid keypresses don't
   * drop updates landing in the same tick.
   */
  setSearchOpen: Dispatch<SetStateAction<boolean>>;
  activeNav: string;
  setActiveNav: (nav: string) => void;
  /**
   * Pending attachments that will be sent with the next AI message.
   * Populated by views (e.g. UsersPage "Ask AI" action) and consumed by
   * AiPanel when the user sends, after which it auto-clears.
   */
  aiContext: AiContextItem[];
  /**
   * Full `useState` setter — accepts either a new array or a functional
   * updater `(prev) => next`. The updater form is preferred when the new
   * value depends on the current one (e.g. removing a single chip) to
   * avoid stale-state bugs.
   */
  setAiContext: Dispatch<SetStateAction<AiContextItem[]>>;
  clearAiContext: () => void;
  /**
   * One-shot prompt used to open the AI panel with its composer pre-filled
   * (but unsent). Set by a caller (e.g. the Identity Home suggestion pills)
   * alongside `setAiOpen(true)`; the AiPanel seeds its input from this and
   * clears it back to `null`.
   */
  pendingAiPrompt: string | null;
  setPendingAiPrompt: Dispatch<SetStateAction<string | null>>;
  /** Identity Manager "Preview as" role. Scopes the IdM sidebar + Home cards. */
  identityRole: RoleId;
  setIdentityRole: (role: RoleId) => void;
  /**
   * Persona picked on the welcome page, or `null` before anyone is picked.
   * Drives the header user and the Active Roles navigation.
   */
  persona: Persona | null;
  setPersonaId: (id: string | null) => void;
  /** Replaces the built-in directory rail when set (the app passes the ARS directory panel). */
  directoryPanel: ReactNode;
}

/**
 * AppShellContext — holds chrome state that must survive page navigations.
 *
 * Each page wraps itself in <AppShell>, so every navigation remounts that
 * subtree. Anything stored in AppShell's local React state (e.g. the AI
 * panel toggle, the secondary nav selection) would reset on every route
 * change. Lifting that state here lets it persist for the session while
 * keeping the per-page AppShell API unchanged.
 *
 * `pinned` is handled separately by useSidebarPinned (localStorage-backed, per
 * persona) because users expect that one to survive reloads, not just navigations.
 */
const AppShellContext = createContext<AppShellContextValue | null>(null);

interface AppShellProviderProps {
  children: ReactNode;
  directoryPanel?: ReactNode;
}

/**
 * AppShellProvider — render once at the App root, above all routed pages.
 */
export function AppShellProvider({ children, directoryPanel = null }: AppShellProviderProps) {
  const [aiOpen, setAiOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('users');
  const [aiContext, setAiContext] = useState<AiContextItem[]>([]);
  const clearAiContext = useCallback(() => setAiContext([]), []);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const [identityRole, setIdentityRole] = useState<RoleId>(readInitialIdentityRole);
  const [personaId, setPersonaId] = useState<string | null>(readInitialPersonaId);
  const persona = useMemo(() => findPersona(personaId) ?? null, [personaId]);

  useEffect(() => {
    try {
      localStorage.setItem(IDENTITY_ROLE_STORAGE_KEY, identityRole);
    } catch {
      /* storage unavailable — silently ignore */
    }
  }, [identityRole]);

  useEffect(() => {
    try {
      if (personaId) localStorage.setItem(PERSONA_STORAGE_KEY, personaId);
      else localStorage.removeItem(PERSONA_STORAGE_KEY);
    } catch {
      /* storage unavailable — silently ignore */
    }
  }, [personaId]);

  const value = useMemo<AppShellContextValue>(
    () => ({
      aiOpen,
      setAiOpen,
      searchOpen,
      setSearchOpen,
      activeNav,
      setActiveNav,
      aiContext,
      setAiContext,
      clearAiContext,
      pendingAiPrompt,
      setPendingAiPrompt,
      identityRole,
      setIdentityRole,
      persona,
      setPersonaId,
      directoryPanel,
    }),
    [
      aiOpen,
      searchOpen,
      activeNav,
      aiContext,
      clearAiContext,
      pendingAiPrompt,
      identityRole,
      persona,
      directoryPanel,
    ],
  );

  return <AppShellContext.Provider value={value}>{children}</AppShellContext.Provider>;
}

/**
 * useAppShell — read/write the shared chrome state. Throws if used outside
 * <AppShellProvider> so misconfiguration is caught immediately.
 */
export function useAppShell(): AppShellContextValue {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    throw new Error('useAppShell must be used inside <AppShellProvider>');
  }
  return ctx;
}
