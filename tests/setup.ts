import * as matchers from "@testing-library/jest-dom/matchers";

// Registra no expect global (globals: true): o import "@testing-library/jest-dom/vitest" não chegava nele.
expect.extend(matchers);

// O jsdom não implementa <dialog>.showModal/close: liga e desliga `open` e dispara "close".
if (typeof HTMLDialogElement !== "undefined" && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
}
