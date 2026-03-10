import { Directive, ElementRef, Input, OnChanges, SimpleChanges, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appHighlightLimited]',
  standalone: true
})
export class HighlightLimitedDirective implements OnChanges {
  @Input() appHighlightLimited: boolean = false;
  @Input() criticalThreshold: boolean = false;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.updateHighlight();
  }

  private updateHighlight(): void {
    if (this.criticalThreshold) {
      this.renderer.setStyle(this.el.nativeElement, 'border-left', '4px solid #f44336');
      this.renderer.setStyle(this.el.nativeElement, 'background-color', 'rgba(244, 67, 54, 0.04)');
    } else if (this.appHighlightLimited) {
      this.renderer.setStyle(this.el.nativeElement, 'border-left', '4px solid #ff9800');
      this.renderer.setStyle(this.el.nativeElement, 'background-color', 'rgba(255, 152, 0, 0.04)');
    } else {
      this.renderer.removeStyle(this.el.nativeElement, 'border-left');
      this.renderer.removeStyle(this.el.nativeElement, 'background-color');
    }
  }
}
