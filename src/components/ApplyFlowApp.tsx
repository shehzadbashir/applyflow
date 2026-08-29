"use client";

import { useEffect, useState } from "react";
import { AppProvider, useAppState, useDispatch } from "@/lib/store";
import { webmcpAvailable, registerWebmcpTools } from "@/lib/webmcp";
import { Header } from "./Header";
import { JobBoard } from "./JobBoard";
import { JobWorkspace } from "./JobWorkspace";
import { Tracker } from "./Tracker";
import { DocsHub } from "./DocsHub";
import { WebmcpPanel } from "./WebmcpPanel";

export default function ApplyFlowApp() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

function Shell() {
  const state = useAppState();
  const dispatch = useDispatch();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    registerWebmcpTools();
    setReady(webmcpAvailable());

    const sync = () => setReady(webmcpAvailable());
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <Header
        tab={state.tab}
        onTab={(tab) => dispatch({ type: "set_tab", tab })}
        webmcpReady={ready}
        pendingCount={state.pending.length}
        onReset={() => {
          if (window.confirm("Reset the whole workspace to fresh demo data?")) {
            dispatch({ type: "reset" });
          }
        }}
      />

      <main className="flex-1">
        {state.tab === "board" && (
          <div className="grid lg:h-[calc(100vh-57px)] lg:grid-cols-[400px_minmax(0,1fr)]">
            <div className="lg:h-full lg:overflow-hidden">
              <JobBoard onOpenJob={() => undefined} />
            </div>
            <div className="min-h-[70vh] lg:h-full lg:min-h-0">
              {state.activeJobId ? (
                <JobWorkspace jobId={state.activeJobId} />
              ) : (
                <div className="flex h-full items-center justify-center p-8 text-slate-500">
                  Select a role to open its workspace.
                </div>
              )}
            </div>
          </div>
        )}

        {state.tab === "tracker" && <Tracker />}
        {state.tab === "docs" && <DocsHub />}
        {state.tab === "webmcp" && <WebmcpPanel />}
      </main>
    </div>
  );
}