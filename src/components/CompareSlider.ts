/**
 * <compare-slider src-a="..." src-b="..." alt-a="..." alt-b="...">
 * Drag, touch, or arrow-key the handle to reveal image B under image A.
 * Dimensions come from the underlying images (identical by validation).
 */
class CompareSlider extends HTMLElement {
  static readonly observedAttributes = ['src-a', 'src-b', 'alt-a', 'alt-b'];
  private pos = 50; // percent, 0 = fully A, 100 = fully B
  private dragging = false;
  private pointerId: number | null = null;
  private mounted = false;
  private imgA: HTMLImageElement | null = null;
  private imgB: HTMLImageElement | null = null;

  connectedCallback() {
    this.tryMount();
  }

  attributeChangedCallback() {
    this.tryMount();
  }

  private tryMount() {
    const a = this.getAttribute('src-a');
    const b = this.getAttribute('src-b');
    const altA = this.getAttribute('alt-a') ?? '';
    const altB = this.getAttribute('alt-b') ?? '';
    if (!a || !b) return;

    if (!this.mounted) {
      this.innerHTML = `
        <div class="slider-inner">
          <div class="layer layer-bottom"><img draggable="false"></div>
          <div class="layer layer-top"><img draggable="false"></div>
          <div class="handle" aria-hidden="true"></div>
        </div>
      `;
      this.imgA = this.querySelector('.layer-top img');
      this.imgB = this.querySelector('.layer-bottom img');

      this.tabIndex = 0;
      this.setAttribute('role', 'slider');
      this.setAttribute('aria-label', 'Reveal comparison');
      this.setAttribute('aria-valuemin', '0');
      this.setAttribute('aria-valuemax', '100');
      this.setAttribute('draggable', 'false');
      this.update();

      this.addEventListener('pointerdown', this.onPointerDown);
      this.addEventListener('pointermove', this.onPointerMove);
      this.addEventListener('pointerup', this.onPointerUp);
      this.addEventListener('pointercancel', this.onPointerUp);
      this.addEventListener('keydown', this.onKeyDown);
      this.addEventListener('dragstart', this.onDragStart);
      this.addEventListener('selectstart', this.onSelectStart);

      this.mounted = true;
    }

    this.applySources(a, b, altA, altB);
  }

  private applySources(a: string, b: string, altA: string, altB: string) {
    if (this.imgA && this.imgA.src !== a) this.imgA.src = a;
    if (this.imgA && this.imgA.alt !== altA) this.imgA.alt = altA;
    if (this.imgB && this.imgB.src !== b) this.imgB.src = b;
    if (this.imgB && this.imgB.alt !== altB) this.imgB.alt = altB;
  }

  // Suppress Safari's native drag/selection — without these, the first
  // drag on the slider triggers a text-selection ghost that swallows
  // pointer events until the user releases and tries again.
  private onDragStart = (e: Event) => {
    e.preventDefault();
  };
  private onSelectStart = (e: Event) => {
    e.preventDefault();
  };

  private onPointerDown = (e: PointerEvent) => {
    e.preventDefault();
    this.dragging = true;
    this.pointerId = e.pointerId;
    try {
      this.setPointerCapture(e.pointerId);
    } catch {
      /* no-op */
    }
    this.setFromEvent(e);
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.setFromEvent(e);
  };

  private onPointerUp = () => {
    this.dragging = false;
    if (this.pointerId != null) {
      try {
        this.releasePointerCapture(this.pointerId);
      } catch {
        /* no-op */
      }
    }
    this.pointerId = null;
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') {
      this.pos = Math.max(0, this.pos - step);
      e.preventDefault();
    } else if (e.key === 'ArrowRight') {
      this.pos = Math.min(100, this.pos + step);
      e.preventDefault();
    } else if (e.key === 'Home') {
      this.pos = 0;
      e.preventDefault();
    } else if (e.key === 'End') {
      this.pos = 100;
      e.preventDefault();
    } else {
      return;
    }
    this.update();
  };

  private setFromEvent(e: PointerEvent) {
    const rect = this.getBoundingClientRect();
    const x = e.clientX - rect.left;
    this.pos = Math.max(0, Math.min(100, (x / rect.width) * 100));
    this.update();
  }

  private update() {
    this.style.setProperty('--left', `${this.pos}%`);
    this.style.setProperty('--right', `${100 - this.pos}%`);
    this.setAttribute('aria-valuenow', String(Math.round(this.pos)));
  }
}

if (!customElements.get('compare-slider')) {
  customElements.define('compare-slider', CompareSlider);
}
