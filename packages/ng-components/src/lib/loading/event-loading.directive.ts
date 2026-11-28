import {
  ComponentRef,
  Directive,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { LoadingComponent } from './loading.component';
import { Observable, take } from 'rxjs';

@Directive({
  selector: '[wskEventLoading]',
  exportAs: 'wskEventLoading',
})
export class EventLoadingDirective implements OnChanges, OnDestroy {
  /**
   * 1st param is the name of the event (e.g. "click") or a list of event names
   * 2nd param is the function that shall be called (with optional arguments)
   * 3rd and 4th param are the optional arguments that are passed to the function
   */
  @Input() wskEventLoading?: [
    string | string[],
    (arg?: any, arg2?: any) => Observable<any>,
    any?,
    any?,
  ];
  @Input() wskEventLoadingDisplay = 'inline-block';

  private component: ComponentRef<LoadingComponent>;

  constructor(
    templateRef: TemplateRef<unknown>,
    private viewContainerRef: ViewContainerRef,
  ) {
    this.component = this.viewContainerRef.createComponent(LoadingComponent);
    this.component.instance.template = templateRef;
    this.component.instance.disable = true;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['wskEventLoading']) {
      this.component.instance.unregisterEventCallback();

      if (this.wskEventLoading) {
        this.component.instance.registerEventCallback(
          this.wskEventLoading[0],
          (event) => this.handleEvent(event),
        );
      }
    }
    if (changes['wskEventLoadingDisplay']) {
      this.component.instance.display = this.wskEventLoadingDisplay;
    }
  }

  public startLoading() {
    this.component.instance.loading = true;
  }

  public stopLoading() {
    this.component.instance.loading = false;
  }

  private handleEvent(event: any): void {
    event.stopPropagation();

    // Without it a submit button would also submit its form, running the action a second time.
    if (event.preventDefault) {
      event.preventDefault();
    }

    if (this.component.instance.loading) {
      return;
    }

    this.component.instance.loading = true;

    this.wskEventLoading![1].call(
      this,
      this.wskEventLoading![2],
      this.wskEventLoading![3],
    )
      .pipe(take(1))
      .subscribe({
        error: () => this.completeLoadingState(event),
        complete: () => this.completeLoadingState(event),
      });
  }

  private completeLoadingState(event: any) {
    this.component.instance.loading = false;
    this.passOnToAncestors(event);
  }

  private passOnToAncestors(event: any) {
    // An event that is still being dispatched cannot be dispatched again, which happens when the handler finishes
    // synchronously. A macrotask is needed, as microtasks may already run between the listeners of a user's click.
    if (event.eventPhase === Event.NONE) {
      this.component.instance.dispatchEvent(event);
    } else {
      setTimeout(() => this.component.instance.dispatchEvent(event));
    }
  }

  ngOnDestroy(): void {
    this.component.instance.unregisterEventCallback();
    this.viewContainerRef.clear();
  }
}
