import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router-dom";
import { CaretRight } from "@phosphor-icons/react";

import { SidebarLink } from "./SidebarLink";
import type { NavFolder } from "./types/console.types";

// One floating panel is open at a time. The panel content lives with its
// folder, but this context lets a folder close the previous one when the
// pointer moves down the rail.
type FolderContextValue = {
  openFolder: string | null;
  open: (label: string) => void;
  close: (label: string) => void;
};

const FolderContext = createContext<FolderContextValue | null>(null);

export function SidebarFolderProvider({ children }: { children: ReactNode }) {
  const [openFolder, setOpenFolder] = useState<string | null>(null);

  const open = useCallback((label: string) => setOpenFolder(label), []);
  const close = useCallback((label: string) => {
    setOpenFolder((current) => (current === label ? null : current));
  }, []);

  // Escape, resize, scroll and outside presses dismiss the panel. Pointer
  // presses inside the folder or panel are handled by the folder itself.
  useEffect(() => {
    if (!openFolder) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenFolder(null);
    };
    const onViewport = () => setOpenFolder(null);
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest(".nx-folder, .nx-fly")) return;
      setOpenFolder(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onViewport);
    window.addEventListener("scroll", onViewport, true);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onViewport);
      window.removeEventListener("scroll", onViewport, true);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openFolder]);

  return (
    <FolderContext.Provider value={{ openFolder, open, close }}>
      {children}
    </FolderContext.Provider>
  );
}

function folderId(label: string) {
  return `nav-folder-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

// A rail entry that reveals its pages in a floating panel. On desktop the
// panel follows the pointer; on phones the same group expands inline so the
// drawer stays usable without hover.
export function SidebarFolder({
  folder,
  mobile = false,
  onNavigate,
}: {
  folder: NavFolder;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const context = useContext(FolderContext);
  if (!context) {
    throw new Error("SidebarFolder must be rendered inside SidebarFolderProvider");
  }
  const { openFolder, open, close } = context;
  const { pathname } = useLocation();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const pinnedRef = useRef(false);
  const focusPanelRef = useRef(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);

  const FolderIcon = folder.icon;
  const leaves = folder.sections.flatMap((section) => section.items);
  const hasActiveChild = leaves.some((item) => pathname === item.to);
  // The provider is keyed by route, so this initial value re-evaluates on
  // navigation: the folder holding the current page starts expanded.
  const [mobileOpen, setMobileOpen] = useState(hasActiveChild);
  const isOpen = mobile ? mobileOpen : openFolder === folder.label;
  const id = folderId(folder.label);

  const clearTimer = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  // Place the floating panel beside the rail and keep it inside the viewport.
  // It renders hidden for the first layout pass so nothing flashes at 0,0.
  useLayoutEffect(() => {
    if (mobile || !isOpen) return;
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;
    const side = trigger.closest(".nx-side");
    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const anchorRight = side ? side.getBoundingClientRect().right : triggerRect.right;
    const left = Math.max(
      12,
      Math.min(anchorRight + 10, window.innerWidth - panelRect.width - 12),
    );
    const top = Math.max(
      12,
      Math.min(triggerRect.top - 12, window.innerHeight - panelRect.height - 12),
    );
    setCoords({ top, left });
  }, [isOpen, mobile]);

  useLayoutEffect(() => {
    // Wait for the placement pass: the panel is hidden until then, and a
    // hidden element cannot take focus.
    if (!isOpen || !coords || !focusPanelRef.current) return;
    focusPanelRef.current = false;
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
  }, [isOpen, coords]);

  const scheduleClose = () => {
    clearTimer();
    closeTimer.current = window.setTimeout(() => {
      if (!pinnedRef.current) close(folder.label);
    }, 140);
  };

  const openPanel = (pinned: boolean) => {
    clearTimer();
    pinnedRef.current = pinned;
    setCoords(null);
    open(folder.label);
  };

  const dismiss = () => {
    pinnedRef.current = false;
    close(folder.label);
  };

  if (mobile) {
    return (
      <div className={`nx-folder-mobile${mobileOpen ? " is-open" : ""}`}>
        <button
          type="button"
          className={`nx-item nx-folder-trigger${hasActiveChild ? " is-active" : ""}${
            mobileOpen ? " is-open" : ""
          }`}
          aria-expanded={mobileOpen}
          aria-controls={id}
          title={folder.label}
          onClick={() => setMobileOpen((value) => !value)}
        >
          <span className="nx-item-icon">
            <FolderIcon size={18} weight={hasActiveChild ? "fill" : "regular"} />
          </span>
          <span className="nx-item-label">{folder.label}</span>
          <CaretRight size={12} className="nx-item-caret" aria-hidden />
        </button>

        {mobileOpen && (
          <div className="nx-sub" id={id}>
            {folder.sections.map((section) => (
              <div className="nx-sub-section" key={section.title}>
                <div className="nx-sub-title">{section.title}</div>
                {section.items.map((item) => (
                  <SidebarLink key={item.to} item={item} nested onNavigate={onNavigate} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const panel = isOpen ? (
    <div
      ref={panelRef}
      className={`nx-fly${folder.sections.length > 1 ? " is-wide" : ""}`}
      style={{
        top: coords?.top ?? 0,
        left: coords?.left ?? 0,
        visibility: coords ? "visible" : "hidden",
      }}
      onMouseEnter={clearTimer}
      onMouseLeave={scheduleClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          dismiss();
          triggerRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (panelRef.current?.contains(next) || triggerRef.current?.contains(next)) {
          return;
        }
        dismiss();
      }}
    >
      <div className="nx-fly-head">
        <span className="nx-fly-title">{folder.label}</span>
        <span className="nx-fly-count">{leaves.length} pages</span>
      </div>

      <div className="nx-fly-cols">
        {folder.sections.map((section) => {
          const SectionIcon = section.icon;
          return (
            <div className="nx-fly-col" key={section.title}>
              <div className="nx-fly-col-title">
                <SectionIcon size={12} weight="bold" aria-hidden />
                {section.title}
              </div>
              <div className="nx-fly-list">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end
                      className={({ isActive }) =>
                        `nx-fly-link${isActive ? " is-active" : ""}`
                      }
                      onClick={() => {
                        dismiss();
                        onNavigate?.();
                      }}
                    >
                      {({ isActive }) => (
                        <>
                          <span className="nx-fly-icon">
                            <Icon size={16} weight={isActive ? "fill" : "regular"} />
                          </span>
                          <span className="nx-fly-label">{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  ) : null;

  const host =
    (document.querySelector(".nx-console") as HTMLElement | null) ?? document.body;

  return (
    <div className="nx-folder">
      <button
        type="button"
        ref={triggerRef}
        className={`nx-item nx-folder-trigger${hasActiveChild ? " is-active" : ""}${
          isOpen ? " is-open" : ""
        }`}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={id}
        title={folder.label}
        onMouseEnter={() => {
          if (!isOpen) openPanel(false);
        }}
        onMouseLeave={scheduleClose}
        onClick={(event) => {
          if (isOpen) {
            dismiss();
            return;
          }
          // A keyboard-generated click should land focus in the panel.
          if (event.detail === 0) focusPanelRef.current = true;
          openPanel(true);
        }}
      >
        <span className="nx-item-icon">
          <FolderIcon size={18} weight={hasActiveChild ? "fill" : "regular"} />
        </span>
        <span className="nx-item-label">{folder.label}</span>
        <CaretRight size={12} className="nx-item-caret" aria-hidden />
      </button>

      {panel ? createPortal(panel, host) : null}
    </div>
  );
}
