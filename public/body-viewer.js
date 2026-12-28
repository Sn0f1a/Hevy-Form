class BodyViewer extends HTMLElement {
  async connectedCallback() {
    const attempt = Symbol();
    this.attempt = attempt;
    const status = document.createElement('div');
    status.className = 'hfModelStatus';
    status.setAttribute('role', 'status');
    status.textContent = 'Loading 3D model…';
    this.replaceChildren(status);
    try {
      const viewer = await import('./model4321.js');
      await viewer.prepare(this.getAttribute('move'));
      if (this.attempt === attempt) viewer.mount.call(this);
    } catch (error) {
      if (this.attempt !== attempt) return;
      console.error('3D model unavailable', error);
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Retry';
      retry.onclick = () => this.connectedCallback();
      status.replaceChildren('Could not load the 3D model.', retry);
      this.replaceChildren(status);
    }
  }

  disconnectedCallback() {
    this.attempt = null;
    this.stop?.();
    this.stop = null;
  }
}
customElements.define('hf-model', BodyViewer);
