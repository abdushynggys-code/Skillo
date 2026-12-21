import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { useI18n } from "../lib/i18n";

type Props = { children: ReactNode; resetKey: string };
type State = { failed: boolean };

const RELOAD_KEY = "englishboost-chunk-reload";

// After a new deploy, old page chunks disappear. Reload once to fetch the fresh build.
export function reloadOnceForNewBuild() {
  if (sessionStorage.getItem(RELOAD_KEY)) return false;
  sessionStorage.setItem(RELOAD_KEY, "1");
  window.location.reload();
  return true;
}

export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page crashed", error, info.componentStack);
    const chunkError = /dynamically imported module|Failed to fetch|Importing a module script failed/i.test(error.message);
    if (chunkError) reloadOnceForNewBuild();
  }

  render() {
    return this.state.failed ? <PageErrorFallback /> : this.props.children;
  }
}

function PageErrorFallback() {
  const { t } = useI18n();
  return (
    <section className="card error-state" role="alert">
      <h1>{t("Something went wrong")}</h1>
      <p>{t("This page could not be shown. Reloading usually fixes it.")}</p>
      <button onClick={() => window.location.reload()}>{t("Reload")}</button>
    </section>
  );
}
