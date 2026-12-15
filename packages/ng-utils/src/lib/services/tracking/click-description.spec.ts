import { describeClick } from './click-description';

describe('describeClick', () => {
  function target(html: string): Element {
    const container = document.createElement('div');
    container.innerHTML = html;
    return container.querySelector('[data-target]') ?? container.children[0];
  }

  it('describes a link to another site', () => {
    expect(
      describeClick(target('<a href="https://other.org/a">x</a>')),
    ).toEqual({
      event: 'externalLinkClicked',
      component: 'browser-tracking',
      data: { url: 'https://other.org/a' },
    });
  });

  it('describes a click inside a link', () => {
    const inner = target(
      '<a href="https://other.org/a"><span data-target>x</span></a>',
    );

    expect(describeClick(inner)?.event).toBe('externalLinkClicked');
  });

  it('uses the event the element names', () => {
    const inner = target(
      `<a href="https://other.org" data-count-event="signup" data-count-component="hero" data-count-data='{"plan":"pro"}'>
        <span data-target>Sign up</span>
      </a>`,
    );

    expect(describeClick(inner)).toEqual({
      event: 'signup',
      component: 'hero',
      data: { plan: 'pro' },
    });
  });

  it('keeps data that is not JSON as text', () => {
    const tagged = target(
      '<button data-count-event="x" data-count-data="a b">x</button>',
    );

    expect(describeClick(tagged)).toEqual({
      event: 'x',
      component: 'browser-tracking',
      data: 'a b',
    });
  });

  it.each([
    { name: 'an internal link', html: '<a href="features">x</a>' },
    { name: 'text', html: '<p>x</p>' },
    {
      name: 'an ignored area',
      html: '<div data-count-ignore><a data-target href="https://other.org" data-count-event="x">x</a></div>',
    },
  ])('ignores $name', ({ html }) => {
    expect(describeClick(target(html))).toBeUndefined();
  });

  it('ignores a missing target', () => {
    expect(describeClick(null)).toBeUndefined();
  });
});
