import { AppTrackingInteractionEvent } from './tracking.service';

const IGNORED = '[data-count-ignore]';
const TAGGED = '[data-count-event]';
const DEFAULT_COMPONENT = 'browser-tracking';

/**
 * Describes a click for tracking, or returns undefined when it is not worth
 * recording.
 *
 * Elements can name their own event (same attributes as the count-count
 * tracker):
 *
 * ```html
 * <a
 *   href="https://example.org"
 *   data-count-event="signup"
 *   data-count-component="hero"
 *   data-count-data='{"plan":"pro"}'
 *   >Sign up</a
 * >
 * <nav data-count-ignore>…</nav>
 * ```
 *
 * Without `data-count-event`, links to another site are recorded as
 * `externalLinkClicked`.
 */
export function describeClick(
  target: EventTarget | null,
): AppTrackingInteractionEvent | undefined {
  // not `instanceof Element`: the target may belong to another window
  const element = target as Element | null;
  if (typeof element?.closest !== 'function' || element.closest(IGNORED)) {
    return undefined;
  }

  const tagged = element.closest<HTMLElement>(TAGGED);
  if (tagged) {
    return describeTagged(tagged);
  }

  const href = element.closest('a')?.getAttribute('href');
  if (href?.startsWith('http://') || href?.startsWith('https://')) {
    return {
      event: 'externalLinkClicked',
      component: DEFAULT_COMPONENT,
      data: { url: href },
    };
  }

  return undefined;
}

function describeTagged(element: HTMLElement): AppTrackingInteractionEvent {
  const { countEvent, countComponent, countData } = element.dataset;

  return {
    event: countEvent || 'clicked',
    component: countComponent || DEFAULT_COMPONENT,
    data: countData === undefined ? undefined : parseData(countData),
  };
}

function parseData(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
