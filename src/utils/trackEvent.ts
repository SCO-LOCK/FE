type ClarityEvent =
  | "project_created"
  | "project_criteria_confirmed"
  | "client_request_analysis_completed"
  | "criteria_extraction_wait_opened"
  | "criteria_extraction_wait_dismissed";

declare global {
  interface Window {
    clarity?: (command: "event", eventName: ClarityEvent) => void;
  }
}

export function trackEvent(eventName: ClarityEvent) {
  try {
    window.clarity?.("event", eventName);
  } catch {
    // Keep analytics failures from interrupting the user action.
  }
}
