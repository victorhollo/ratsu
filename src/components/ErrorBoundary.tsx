import { Component, type ReactNode } from 'react';
import { logError } from '../lib/errorLog';
import { PageHead } from './ui';
import { T } from '../lib/i18n';

/** A crash in one page shows a short note instead of a blank screen, and goes to the error log. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    logError(e);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="page narrow">
        <PageHead title={T('Jotain meni vikaan.')} grey={T('Tietosi ovat tallessa.')} />
        <p className="muted">{T('Virhe tallentui Asetusten virhelokiin.')}</p>
        {/* a reload also fixes the common case: a new version replaced the files this page wanted to load */}
        <button className="btn primary" onClick={() => location.reload()}>
          {T('Yritä uudelleen')}
        </button>
      </div>
    );
  }
}
