/**
 * <compare-toggle src-a="..." src-b="..." alt-a="..." alt-b="..." label-a="..." label-b="...">
 * Click or press space to flip between the two images in place.
 * Useful for spotting subtle differences — the brain is good at change
 * detection between identical framings.
 */
class CompareToggle extends HTMLElement {
  static readonly observedAttributes = ['src-a', 'src-b', 'alt-a', 'alt-b', 'label-a', 'label-b'];
  private showingB = false;
  private mounted = false;
  private imgEl: HTMLImageElement | null = null;
  private labelEl: HTMLSpanElement | null = null;

  connectedCallback() {
    this.tryMount();
  }

  attributeChangedCallback() {
    this.tryMount();
  }

  private tryMount() {
    const a = this.getAttribute('src-a');
    const b = this.getAttribute('src-b');
    if (!a || !b) return;

    if (!this.mounted) {
      this.innerHTML = `
        <img draggable="false">
        <span class="label"></span>
      `;
      this.imgEl = this.querySelector('img');
      this.labelEl = this.querySelector('.label');

      this.tabIndex = 0;
      this.setAttribute('role', 'button');
      this.setAttribute('aria-pressed', 'false');

      this.addEventListener('click', this.toggle);
      this.addEventListener('keydown', this.onKeyDown);

      this.mounted = true;
    }

    this.applyState();
    this.updateAriaLabel();

    // Preload B so the first toggle is instant.
    const preload = new Image();
    preload.src = b;
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.toggle);
    this.removeEventListener('keydown', this.onKeyDown);
  }

  private applyState() {
    const a = this.getAttribute('src-a') ?? '';
    const b = this.getAttribute('src-b') ?? '';
    const altA = this.getAttribute('alt-a') ?? '';
    const altB = this.getAttribute('alt-b') ?? '';
    const labelA = this.getAttribute('label-a') ?? 'A';
    const labelB = this.getAttribute('label-b') ?? 'B';
    const src = this.showingB ? b : a;
    const alt = this.showingB ? altB : altA;
    const label = this.showingB ? labelB : labelA;
    if (this.imgEl && this.imgEl.src !== src) this.imgEl.src = src;
    if (this.imgEl && this.imgEl.alt !== alt) this.imgEl.alt = alt;
    if (this.labelEl) this.labelEl.textContent = label;
  }

  private updateAriaLabel() {
    const labelA = this.getAttribute('label-a') ?? 'A';
    const labelB = this.getAttribute('label-b') ?? 'B';
    this.setAttribute('aria-label', `Toggle between ${labelA} and ${labelB}`);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this.toggle();
    }
  };

  private toggle = () => {
    this.showingB = !this.showingB;
    this.applyState();
    this.setAttribute('aria-pressed', this.showingB ? 'true' : 'false');
  };
}

if (!customElements.get('compare-toggle')) {
  customElements.define('compare-toggle', CompareToggle);
}
