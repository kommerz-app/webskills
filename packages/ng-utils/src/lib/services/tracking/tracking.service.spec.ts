import { TestBed } from '@angular/core/testing';
import { TrackingAdapter } from './tracking.adapter';
import { TrackingService } from './tracking.service';
import { Session } from './tracking';

describe('TrackingService', () => {
  let trackSession: ReturnType<typeof vi.fn<(session: Session) => void>>;
  let originalUrl: string;

  beforeEach(() => {
    originalUrl = window.location.href;
    trackSession = vi.fn<(session: Session) => void>();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: TrackingAdapter,
          useValue: { trackSession } as Partial<TrackingAdapter>,
        },
      ],
    });
  });

  afterEach(() => {
    history.replaceState(null, '', originalUrl);
  });

  function openUrl(url: string): void {
    history.replaceState(null, '', url);
  }

  function trackedSession(): Session {
    return trackSession.mock.calls[0][0];
  }

  it('sends the query of the landing page for the backend to read campaign tags and click ids', () => {
    // Given
    openUrl('/start?utm_source=news&fbclid=IwAR3xyz');

    // When
    TestBed.inject(TrackingService).trackSession();

    // Then
    expect(trackedSession().landingQuery).toBe(
      '?utm_source=news&fbclid=IwAR3xyz',
    );
  });

  it('sends no landing query if the landing page has none', () => {
    // Given
    openUrl('/start');

    // When
    TestBed.inject(TrackingService).trackSession();

    // Then
    expect(trackedSession().landingQuery).toBeUndefined();
  });
});
