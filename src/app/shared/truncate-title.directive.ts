import { Directive, ElementRef, inject } from '@angular/core';

/**
 * Shows the element's full text as a native tooltip, but only when it is
 * visually truncated (e.g. by `line-clamp-*`). Checked on hover so it stays
 * correct after resizes; never runs during SSR.
 */
@Directive({
  selector: '[appTruncateTitle]',
  standalone: true,
  host: { '(mouseenter)': 'update()' },
})
export class TruncateTitleDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  protected update(): void {
    const e = this.el.nativeElement;
    const truncated = e.scrollHeight > e.clientHeight || e.scrollWidth > e.clientWidth;
    if (truncated) {
      e.title = e.textContent?.trim() ?? '';
    } else {
      e.removeAttribute('title');
    }
  }
}
