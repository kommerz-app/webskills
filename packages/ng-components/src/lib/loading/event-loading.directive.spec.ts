import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, of, Subject } from 'rxjs';
import { EventLoadingDirective } from './event-loading.directive';

@Component({
  imports: [EventLoadingDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form (submit)="formSubmitted = true">
      <button
        type="submit"
        *wskEventLoading="[['click', 'blur'], handler, 'first', 'second']"
      >
        Save
      </button>
    </form>
  `,
})
class HostComponent {
  formSubmitted = false;
  receivedArguments: unknown[][] = [];
  pendingRequest = new Subject<void>();
  response: Observable<void> = this.pendingRequest;

  handler = (...args: unknown[]): Observable<void> => {
    this.receivedArguments.push(args);
    return this.response;
  };
}

describe('EventLoadingDirective', () => {
  async function renderHost() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const button = fixture.nativeElement.querySelector('button');
    return {
      host: fixture.componentInstance,
      button,
      page: fixture.nativeElement,
    };
  }

  function countClicksReaching(ancestor: HTMLElement) {
    const clicks = { count: 0 };
    ancestor.addEventListener('click', () => clicks.count++);
    return clicks;
  }

  it('calls the handler only once while it is still loading', async () => {
    // Given
    const { host, button } = await renderHost();

    // When
    button.dispatchEvent(new Event('click'));
    button.dispatchEvent(new Event('blur'));

    // Then
    expect(host.receivedArguments.length).toBe(1);
  });

  it('calls the handler again once loading has finished', async () => {
    // Given
    const { host, button } = await renderHost();
    button.dispatchEvent(new Event('click'));
    host.pendingRequest.next();

    // When
    button.dispatchEvent(new Event('click'));

    // Then
    expect(host.receivedArguments.length).toBe(2);
  });

  it('reacts to every configured event', async () => {
    // Given
    const { host, button } = await renderHost();

    // When
    button.dispatchEvent(new Event('blur'));

    // Then
    expect(host.receivedArguments.length).toBe(1);
  });

  it('passes both configured arguments to the handler', async () => {
    // Given
    const { host, button } = await renderHost();

    // When
    button.dispatchEvent(new Event('click'));

    // Then
    expect(host.receivedArguments[0]).toEqual(['first', 'second']);
  });

  it('keeps a submit button from submitting its form', async () => {
    // Given
    const { host, button } = await renderHost();

    // When
    button.click();

    // Then
    expect(host.formSubmitted).toBe(false);
  });

  it('lets the event reach the ancestors once loading has finished', async () => {
    // Given
    const { host, button, page } = await renderHost();
    const clicksReachingPage = countClicksReaching(page);
    button.click();

    // When
    host.pendingRequest.next();

    // Then
    expect(clicksReachingPage.count).toBe(1);
  });

  it('lets the event reach the ancestors when the handler finishes immediately', async () => {
    // Given
    const { host, button, page } = await renderHost();
    const clicksReachingPage = countClicksReaching(page);
    host.response = of(undefined);

    // When
    button.click();
    await new Promise((resolve) => setTimeout(resolve));

    // Then
    expect(clicksReachingPage.count).toBe(1);
  });

  it('disables the element while loading', async () => {
    // Given
    const { button } = await renderHost();

    // When
    button.dispatchEvent(new Event('click'));

    // Then
    expect(button.disabled).toBe(true);
  });
});
