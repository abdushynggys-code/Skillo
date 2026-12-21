import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { supabase } from "./supabase";
import { DATA_CHANGED } from "./dataEvents";

const FALLBACK_POLL_MS = 30_000;
const ROUTE_STALE_MS = 15_000;

export function useLiveSync(userId: string | undefined, paused: boolean, tables: string[], refresh: () => void | Promise<void>) {
  const latest = useRef(refresh);
  latest.current = refresh;
  const lastRun = useRef(0);
  const [path] = useLocation();
  const tableKey = tables.join(",");
  useEffect(() => {
    if (!userId || paused) return;
    let active = true;
    lastRun.current = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let poll: ReturnType<typeof setInterval> | undefined;
    const update = () => {
      if (!active) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.hidden) return;
        lastRun.current = Date.now();
        void latest.current();
      }, 180);
    };
    const channel = supabase.channel(`sync:${crypto.randomUUID()}`);
    for (const table of tableKey.split(",")) channel.on("postgres_changes", { event: "*", schema: "public", table }, update);
    channel.subscribe((status) => {
      if (!active) return;
      clearInterval(poll);
      poll = undefined;
      if (status !== "SUBSCRIBED") poll = setInterval(update, FALLBACK_POLL_MS);
    });
    window.addEventListener(DATA_CHANGED, update);
    window.addEventListener("focus", update);
    window.addEventListener("online", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      active = false;
      clearTimeout(timer);
      clearInterval(poll);
      window.removeEventListener(DATA_CHANGED, update);
      window.removeEventListener("focus", update);
      window.removeEventListener("online", update);
      document.removeEventListener("visibilitychange", update);
      void supabase.removeChannel(channel);
    };
  }, [userId, paused, tableKey]);
  useEffect(() => {
    if (!userId || paused || Date.now() - lastRun.current < ROUTE_STALE_MS) return;
    lastRun.current = Date.now();
    void latest.current();
  }, [path, userId, paused]);
}
