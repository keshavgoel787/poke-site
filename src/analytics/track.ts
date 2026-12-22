export type PortfolioEvent =
  | 'resume-open' | 'resume-download' | 'github-click' | 'linkedin-click'
  | 'email-click' | 'email-copy' | 'experience-open' | 'project-open'
  | 'project-repository-click' | 'music-play';

declare global {
  interface Window {
    umami?: { track: (name: string, data?: { entry: string }) => unknown };
  }
}

export function track(event: PortfolioEvent, entryId?: string): void {
  try {
    const sent = entryId
      ? window.umami?.track(event, { entry: entryId })
      : window.umami?.track(event);
    void Promise.resolve(sent).catch(() => undefined);
  } catch {
    // A blocked analytics script must never prevent a visitor action.
  }
}
