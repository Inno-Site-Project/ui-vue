/* jsdom не умеет размеры, прокрутку и медиазапросы */
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
if (typeof window !== "undefined") {
  window.ResizeObserver ??= Observer;
  window.IntersectionObserver ??= Observer;
  window.matchMedia ??= () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.scrollTo ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
}
