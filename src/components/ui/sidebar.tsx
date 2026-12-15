"use client";

// shadcn/ui radix-nova Sidebar, limited to left-side icon collapse and Sheet.
import * as React from "react";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const SidebarContext = React.createContext<{
  open: boolean;
  hasToggled: boolean;
  toggleSidebar: () => void;
} | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) throw new Error("SidebarProvider is required");
  return context;
}

const preference = "fit-to-attach:sidebar";
// Static pages cannot read localStorage on the server. Set the layout attribute
// as the browser parses the sidebar, before the first paint and React hydration.
const restoreLayout = `try {
  if (localStorage.getItem("${preference}") === "collapsed") {
    document.currentScript.parentElement.dataset.collapsible = "icon";
  }
} catch {}`;

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}
function readPreference() {
  try {
    return localStorage.getItem(preference) !== "collapsed";
  } catch {
    return true;
  }
}
function SidebarProvider({ children }: { children: React.ReactNode }) {
  const saved = React.useSyncExternalStore(
    subscribe,
    readPreference,
    () => true,
  );
  const [override, setOpen] = React.useState<boolean>();
  const open = override ?? saved;
  function toggleSidebar() {
    setOpen(!open);
    try {
      localStorage.setItem(preference, open ? "collapsed" : "expanded");
    } catch {
      /* The in-memory preference still works. */
    }
  }
  return (
    <SidebarContext.Provider
      value={{ open, toggleSidebar, hasToggled: override !== undefined }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

function SidebarTrigger({
  expand,
  collapse,
}: {
  expand: string;
  collapse: string;
}) {
  const { open, toggleSidebar } = useSidebar();
  const label = open ? collapse : expand;
  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-touch"
      title={label}
      aria-label={label}
      aria-controls="desktop-sidebar"
      aria-expanded={open}
      onClick={toggleSidebar}
    >
      <PanelLeftClose className="group-data-[collapsible=icon]/sidebar:hidden" />
      <PanelLeftOpen className="hidden group-data-[collapsible=icon]/sidebar:block" />
    </Button>
  );
}

function Sidebar({
  children,
  title,
  close,
  expand,
  collapse,
}: {
  children: React.ReactNode;
  title: string;
  close: string;
  expand: string;
  collapse: string;
}) {
  const { open, hasToggled } = useSidebar();
  const [openMobile, setOpenMobile] = React.useState(false);
  React.useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const reset = () => {
      if (desktop.matches) setOpenMobile(false);
    };
    desktop.addEventListener("change", reset);
    return () => desktop.removeEventListener("change", reset);
  }, []);
  return (
    <>
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon-touch"
            className="lg:hidden"
            aria-label={title}
          >
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          data-mobile="true"
          aria-describedby={undefined}
          className="max-w-72 gap-2 overflow-y-auto border-border/60 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]"
        >
          <SheetHeader className="flex-row items-center justify-between gap-2 border-b border-border/60 p-3">
            <SheetTitle>{title}</SheetTitle>
            <SheetClose asChild>
              <Button variant="ghost" size="icon-touch" aria-label={close}>
                <X />
              </Button>
            </SheetClose>
          </SheetHeader>
          <div
            className="p-2"
            onClickCapture={(e) => {
              if (e.target instanceof Element && e.target.closest("a"))
                setOpenMobile(false);
            }}
          >
            {children}
          </div>
        </SheetContent>
      </Sheet>
      <aside
        id="desktop-sidebar"
        data-slot="sidebar"
        data-motion={hasToggled || undefined}
        data-state={open ? "expanded" : "collapsed"}
        suppressHydrationWarning
        data-collapsible={open ? "" : "icon"}
        className="group/sidebar fixed inset-y-0 left-0 hidden w-(--sidebar-width) flex-col overflow-y-auto border-r border-border/60 bg-background lg:flex"
      >
        <script dangerouslySetInnerHTML={{ __html: restoreLayout }} />
        <div
          data-slot="sidebar-header"
          className="flex min-h-16 items-center justify-between border-b border-border/60 px-3"
        >
          <span className="min-w-0 overflow-hidden indent-2 text-sm font-medium whitespace-nowrap text-muted-foreground group-data-[collapsible=icon]/sidebar:opacity-0">
            {title}
          </span>
          <SidebarTrigger expand={expand} collapse={collapse} />
        </div>
        <div data-slot="sidebar-content" className="flex flex-col gap-2 p-3">
          {children}
        </div>
      </aside>
    </>
  );
}
function SidebarMenuButton({
  isActive,
  children,
}: {
  isActive: boolean;
  children: React.ReactElement;
}) {
  return (
    <Button
      data-sidebar="menu-button"
      variant={isActive ? "secondary" : "ghost"}
      size="touch"
      className="w-full justify-start group-data-[slot=sidebar]/sidebar:px-3.5 group-data-[slot=sidebar]/sidebar:[&>span]:overflow-hidden group-data-[slot=sidebar]/sidebar:[&>span]:whitespace-nowrap group-data-[collapsible=icon]/sidebar:[&>span]:opacity-0"
      asChild
    >
      {children}
    </Button>
  );
}
export {
  SidebarMenuButton,
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  useSidebar,
};
