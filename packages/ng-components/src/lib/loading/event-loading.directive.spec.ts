import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, Subject } from 'rxjs';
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

  handler = (...args: unknown[]): Observable<void> => {
    this.receivedArguments.push(args);
    return this.pendingRequest;
  };
}

describe('EventLoadingDirective', () => {
  async function renderHost() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const button = fixture.nativeElement.querySelector('button');
    return { host: fixture.componentInstance, button };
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

  it('disables the element while loading', async () => {
    // Given
    const { button } = await renderHost();

    // When
    button.dispatchEvent(new Event('click'));

    // Then
    expect(button.disabled).toBe(true);
  });
});
