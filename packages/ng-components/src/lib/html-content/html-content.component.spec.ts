import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { HtmlContentComponent } from './html-content.component';

describe('HtmlContentComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HtmlContentComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
  });

  it('routes internal links of fetched content through the router', async () => {
    const fixture = TestBed.createComponent(HtmlContentComponent);
    fixture.componentRef.setInput('url', 'content.html');
    await fixture.whenStable();

    TestBed.inject(HttpTestingController)
      .expectOne('content.html')
      .flush('<a href="features/appointments">link</a>');
    await fixture.whenStable();

    const anchor: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    expect(anchor.hasAttribute('data-link')).toBe(true);

    const navigate = vi
      .spyOn(TestBed.inject(Router), 'navigate')
      .mockResolvedValue(true);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    anchor.dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(navigate).toHaveBeenCalledWith(['features/appointments'], undefined);
  });
});
