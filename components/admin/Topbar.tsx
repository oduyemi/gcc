"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Menu,
  User,
  LogOut,
  ChevronDown,
  Loader2,
  X,
  ArrowUpRight,
  FileText,
  CalendarDays,
  Users,
  BookOpen,
  LayoutDashboard,
  Image as ImageIcon,
  Command,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AdminTopbarProps {
  setMobileOpen: () => void;
}

interface AuthUser {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  role: "user" | "admin";
  image?: string | null;
  firstLogin?: boolean;
}

interface SearchResult {
  id: string;
  title: string;
  description: string;
  href: string;
  group: string;
  kind: "page" | "record";
  date?: string;
}

interface SearchResponse {
  success: boolean;
  results: SearchResult[];
  message?: string;
}

const getResultIcon = (group: string) => {
  switch (group) {
    case "Navigation":
      return LayoutDashboard;
    case "Administrators":
      return Users;
    case "Blog":
      return BookOpen;
    case "Events":
      return CalendarDays;
    case "Gallery":
      return ImageIcon;
    default:
      return FileText;
  }
};

export const AdminTopbar = ({
  setMobileOpen,
}: AdminTopbarProps) => {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Search state
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [searchError, setSearchError] = useState("");

  // Fetch authenticated user
  useEffect(() => {
    let active = true;

    const fetchUser = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          if (response.status === 401 && active) {
            router.replace("/admin/login");
          }
          return;
        }

        const data = await response.json();

        if (active && data.user) {
          setUser(data.user);
          setImageError(false);
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchUser();

    return () => {
      active = false;
    };
  }, [router]);

  // Global search with debounce
  useEffect(() => {
    const query = search.trim();

    if (query.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError("");
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      try {
        setSearching(true);
        setSearchError("");

        const response = await fetch(
          `/api/admin/search?q=${encodeURIComponent(query)}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          if (response.status === 401) {
            router.replace("/admin/login");
            return;
          }

          throw new Error("Search request failed.");
        }

        const data: SearchResponse = await response.json();

        setResults(data.results ?? []);
        setActiveIndex(-1);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Global search error:", error);
        setSearchError("Unable to search right now. Please try again.");
        setResults([]);
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [search, router]);

  // Navigate to selected result
  const selectResult = useCallback(
    (result: SearchResult) => {
      setSearch("");
      setResults([]);
      setSearchOpen(false);
      setActiveIndex(-1);
      router.push(result.href);
    },
    [router]
  );

  // Keyboard navigation
  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Escape") {
      setSearchOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSearchOpen(true);

      setActiveIndex((current) =>
        results.length
          ? (current + 1) % results.length
          : -1
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((current) =>
        results.length
          ? current <= 0
            ? results.length - 1
            : current - 1
          : -1
      );
      return;
    }

    if (event.key === "Enter" && results.length > 0) {
      event.preventDefault();

      const selected =
        results[activeIndex >= 0 ? activeIndex : 0];

      if (selected) selectResult(selected);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      setUser(null);

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  };

  // User details
  const fullName = user
    ? `${user.fname} ${user.lname}`.trim()
    : "Loading...";

  const initials = user
    ? `${user.fname?.[0] ?? ""}${user.lname?.[0] ?? ""}`.toUpperCase()
    : "U";

  const roleLabel =
    user?.role === "admin" ? "Administrator" : "User";

  const userImage =
    user?.image && !imageError ? user.image : null;

  const showSearchResults =
    searchOpen && search.trim().length >= 2;

  // Avatar
  const Avatar = ({ size = "h-10 w-10" }: { size?: string }) => (
    <div
      className={`
        ${size} flex shrink-0 items-center justify-center
        overflow-hidden rounded-xl
        border border-white/10 bg-primary
        text-sm font-semibold text-white
      `}
    >
      {loading ? (
        <Loader2 size={17} className="animate-spin" />
      ) : userImage ? (
        <img
          src={userImage}
          alt={`${fullName}'s profile`}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        initials
      )}
    </div>
  );

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="
        sticky top-0 z-40
        border-b border-white/[0.08]
        bg-[#090D18]/90
        backdrop-blur-2xl
      "
    >
      <div className="flex h-[76px] items-center gap-3 px-4 sm:px-6 lg:px-8">

        {/* Mobile menu */}
        <button
          type="button"
          onClick={setMobileOpen}
          aria-label="Open navigation"
          className="
            flex h-10 w-10 shrink-0 items-center justify-center
            rounded-xl border border-white/10
            bg-white/[0.04] text-slate-300
            transition hover:bg-white/10 hover:text-white
            lg:hidden
          "
        >
          <Menu size={19} />
        </button>

        {/* Search */}
        <div className="relative min-w-0 flex-1">
          <div
            className={`
              relative flex h-11 max-w-[600px] items-center
              rounded-xl border transition-all duration-200
              ${
                searchOpen
                  ? "border-primary/50 bg-white/[0.07] ring-2 ring-primary/10"
                  : "border-white/[0.09] bg-white/[0.035] hover:border-white/20"
              }
            `}
          >
            <Search
              size={17}
              className="ml-4 shrink-0 text-slate-500"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search pages, people, events, forms..."
              autoComplete="off"
              aria-label="Search dashboard"
              aria-expanded={showSearchResults}
              className="
                h-full min-w-0 flex-1 bg-transparent
                px-3 text-sm text-white
                outline-none placeholder:text-slate-500
              "
            />

            {searching ? (
              <Loader2
                size={16}
                className="mr-3 animate-spin text-slate-400"
              />
            ) : search ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSearchOpen(true);
                }}
                aria-label="Clear search"
                className="mr-3 text-slate-500 transition hover:text-white"
              >
                <X size={16} />
              </button>
            ) : (
              <div
                className="
                  mr-3 hidden items-center gap-1.5
                  rounded-md border border-white/10
                  bg-white/[0.04] px-2 py-1
                  text-[10px] text-slate-500 sm:flex
                "
              >
                <Command size={11} />
                <span>Search</span>
              </div>
            )}
          </div>

          {/* Search results */}
          <AnimatePresence>
            {showSearchResults && (
              <>
                {/* Click-away layer */}
                <button
                  type="button"
                  aria-label="Close search results"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setSearchOpen(false)}
                />

                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.99 }}
                  transition={{ duration: 0.15 }}
                  className="
                    absolute left-0 top-[calc(100%+10px)]
                    z-50 w-full max-w-[600px]
                    overflow-hidden rounded-2xl
                    border border-white/10
                    bg-[#101725] shadow-2xl
                  "
                >
                  <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-300">
                        Search results
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Results for "{search.trim()}"
                      </p>
                    </div>

                    <span className="text-[10px] text-slate-500">
                      ESC to close
                    </span>
                  </div>

                  <div className="max-h-[min(65vh,460px)] overflow-y-auto p-2">

                    {searching && results.length === 0 && (
                      <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-400">
                        <Loader2 size={17} className="animate-spin" />
                        Searching...
                      </div>
                    )}

                    {!searching &&
                      search.trim().length >= 2 &&
                      results.length === 0 &&
                      !searchError && (
                        <div className="px-4 py-10 text-center">
                          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-slate-500">
                            <Search size={19} />
                          </div>

                          <p className="text-sm font-medium text-white">
                            No results found
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Try another name, title, email or keyword.
                          </p>
                        </div>
                      )}

                    {searchError && (
                      <div className="px-4 py-8 text-center text-sm text-red-400">
                        {searchError}
                      </div>
                    )}

                    {results.map((result, index) => {
                      const Icon = getResultIcon(result.group);

                      return (
                        <button
                          type="button"
                          key={result.id}
                          onClick={() => selectResult(result)}
                          onMouseEnter={() => setActiveIndex(index)}
                          className={`
                            group flex w-full items-center gap-3
                            rounded-xl px-3 py-3 text-left
                            transition-colors
                            ${
                              activeIndex === index
                                ? "bg-white/[0.08]"
                                : "hover:bg-white/[0.05]"
                            }
                          `}
                        >
                          <div
                            className="
                              flex h-9 w-9 shrink-0 items-center
                              justify-center rounded-lg
                              border border-white/[0.07]
                              bg-white/[0.04] text-slate-400
                              group-hover:border-primary/20
                              group-hover:bg-primary/10
                              group-hover:text-primary
                            "
                          >
                            <Icon size={16} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-medium text-slate-200">
                                {result.title}
                              </p>

                              {result.kind === "record" && (
                                <span className="shrink-0 rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-slate-500">
                                  Record
                                </span>
                              )}
                            </div>

                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {result.description}
                            </p>
                          </div>

                          <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                            <span className="text-[10px] text-slate-500">
                              {result.group}
                            </span>
                            <ArrowUpRight
                              size={14}
                              className="text-slate-600 transition group-hover:text-primary"
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {results.length > 0 && (
                    <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-2.5">
                      <p className="text-[10px] text-slate-500">
                        {results.length} result{results.length === 1 ? "" : "s"}
                      </p>

                      <p className="text-[10px] text-slate-500">
                        ↑ ↓ Navigate · Enter Open
                      </p>
                    </div>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Profile menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              disabled={loading || !user}
              className="
                flex shrink-0 items-center gap-2.5
                rounded-xl border border-white/[0.08]
                bg-white/[0.035] p-1.5 pr-2.5
                transition hover:border-white/20
                hover:bg-white/[0.07]
                disabled:opacity-60
              "
            >
              <Avatar size="h-9 w-9" />

              <div className="hidden min-w-0 text-left sm:block">
                <p className="max-w-[130px] truncate text-xs font-semibold text-white">
                  {fullName}
                </p>

                <p className="mt-0.5 text-[10px] text-slate-500">
                  {roleLabel}
                </p>
              </div>

              <ChevronDown
                size={14}
                className="hidden text-slate-500 sm:block"
              />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={10}
            className="w-64 border-white/10 bg-[#101725] text-white"
          >
            <div className="flex items-center gap-3 px-3 py-3">
              <Avatar size="h-11 w-11" />

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {fullName}
                </p>

                <p className="truncate text-xs text-slate-400">
                  {user?.email}
                </p>

                <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-primary">
                  {roleLabel}
                </p>
              </div>
            </div>

            <DropdownMenuSeparator className="bg-white/10" />

            <DropdownMenuItem
              onClick={() => router.push("/admin/profile")}
              className="cursor-pointer focus:bg-white/[0.07] focus:text-white"
            >
              <User className="mr-2 h-4 w-4" />
              My Profile
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-white/10" />

            <DropdownMenuItem
              onClick={handleLogout}
              disabled={loggingOut}
              className="
                cursor-pointer text-red-400
                focus:bg-red-500/10 focus:text-red-400
              "
            >
              {loggingOut ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="mr-2 h-4 w-4" />
              )}

              {loggingOut ? "Logging out..." : "Log Out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.header>
  );
};
