import * as React from "react";
import { cn } from "../../lib/cn";

interface DropdownMenuProps {
  trigger: React.ReactNode;
  menu: React.ReactNode;
}

let DROPDOWN_ID = 0;

export function DropdownMenu({ trigger, menu }: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const idRef = React.useRef<number>(++DROPDOWN_ID) as React.MutableRefObject<number>;

  // Close when clicking outside or on Escape
  React.useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (
        open &&
        !menuRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    function onGlobalDropdownOpen(ev: Event) {
      try {
        const detail = (ev as CustomEvent)?.detail;
        if (detail?.id !== idRef.current) setOpen(false);
      } catch (err) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("dropdown-open", onGlobalDropdownOpen as EventListener);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("dropdown-open", onGlobalDropdownOpen as EventListener);
    };
  }, [open]);

  // Helper to dispatch a global event so only one dropdown remains open at a time
  const notifyOpen = React.useCallback(() => {
    try {
      window.dispatchEvent(new CustomEvent("dropdown-open", { detail: { id: idRef.current } }));
    } catch (err) {
      // ignore
    }
  }, []);

  // Render trigger: clone element to attach handlers/refs when possible
  const triggerNode = React.useMemo(() => {
    if (React.isValidElement(trigger)) {
      const orig = trigger as React.ReactElement;
      const origOnClick = (orig.props as any).onClick;
      const origRef = (orig as any).ref;

      return React.cloneElement(orig, {
        ref: (el: HTMLElement) => {
          triggerRef.current = el;
          if (typeof origRef === "function") origRef(el);
          else if (origRef && typeof origRef === "object") origRef.current = el;
        },
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          if (typeof origOnClick === "function") origOnClick(e);
          setOpen((prev) => {
            const next = !prev;
            if (next) notifyOpen();
            return next;
          });
        },
        "aria-expanded": open,
        "aria-haspopup": "menu",
      });
    }

    // Fallback wrapper
    return (
      <button
        ref={(el) => (triggerRef.current = el)}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => {
            const next = !prev;
            if (next) notifyOpen();
            return next;
          });
        }}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {trigger}
      </button>
    );
  }, [trigger, notifyOpen, open]);

  return (
    <div className="relative inline-block text-left">
      <div>{triggerNode}</div>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          tabIndex={-1}
          className={cn(
            "absolute right-0 mt-2 w-56 rounded-3xl border border-border bg-background p-2 shadow-card",
            "z-50"
          )}
          onClickCapture={() => {
            // Close on any menu item selection before navigation
            setOpen(false);
          }}
          onKeyDown={(e) => {
            if ((e as React.KeyboardEvent).key === "Escape") setOpen(false);
          }}
        >
          {menu}
        </div>
      )}
    </div>
  );
}
