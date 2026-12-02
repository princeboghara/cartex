"use client";

import { useEffect, useRef } from "react";

/**
 * Synchronizes aria-invalid, dynamic aria-describedby error references,
 * and a single debounced polite live-region announcer with CSS :user-invalid
 * (plus WeakMap fallback where :user-invalid is unavailable).
 */
export function useAccessibleFormSync(formRef: React.RefObject<HTMLFormElement | null>) {
  const announcerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.className = "visually-hidden";
    document.body.append(announcer);
    announcerRef.current = announcer;

    const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
    const dirtyState = new WeakMap<Element, { hasInteracted: boolean; hasBlurred: boolean }>();
    const flagged = new WeakSet<Element>();
    const announced = new WeakSet<Element>();
    let announceTimer: ReturnType<typeof setTimeout> | undefined;
    let announcedField: Element | null = null;

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const spokenText = (node: HTMLElement): string => {
      const copy = node.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy
        .querySelectorAll('[role="img"][aria-label]')
        .forEach((n) => n.replaceWith(`${n.getAttribute("aria-label")}: `));
      return (copy.textContent || "").replace(/\s+/g, " ").trim();
    };

    const announceError = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const errorEl = document.getElementById(errorId);
      if (!errorEl) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
      clearTimeout(announceTimer);
      announcer.textContent = "";
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(errorEl);
      }, 500);
    };

    const isFieldInvalid = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
      if (el.dataset.serverInvalid === "true") return true;
      if (supportsUserInvalid) return el.matches(":user-invalid");
      return el.classList.contains("user-invalid-fallback");
    };

    const syncAria = (target: EventTarget | null, announce = false) => {
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches("input, select, textarea")) return;
      const el = target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      const invalid = isFieldInvalid(el);

      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute("aria-invalid", "true");
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = "";
        }
      }
    };

    // Initialize aria-invalid="false" on every mounted and dynamically added form control
    const initControls = () => {
      form.querySelectorAll("input, select, textarea").forEach((el) => {
        if (!el.hasAttribute("aria-invalid")) {
          el.setAttribute("aria-invalid", "false");
        }
      });
    };
    initControls();

    const mutationObserver = new MutationObserver(() => {
      initControls();
    });
    mutationObserver.observe(form, { childList: true, subtree: true });

    const onBlur = (e: Event) => {
      const target = e.target;
      if (!supportsUserInvalid && target instanceof HTMLInputElement) {
        const st = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
        st.hasBlurred = true;
        dirtyState.set(target, st);
        if (st.hasInteracted) {
          target.classList.toggle("user-invalid-fallback", !target.validity.valid);
        }
      }
      syncAria(target, true);
    };

    const onInput = (e: Event) => {
      const target = e.target;
      if (!supportsUserInvalid && target instanceof HTMLElement && "validity" in target) {
        const el = target as HTMLInputElement;
        const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
        st.hasInteracted = true;
        dirtyState.set(el, st);
        if (st.hasBlurred) {
          el.classList.toggle("user-invalid-fallback", !el.validity.valid);
        }
      }
      if (target instanceof HTMLElement && target.hasAttribute("aria-invalid")) {
        syncAria(target, false);
      }
    };

    const onChange = (e: Event) => {
      const target = e.target;
      if (!supportsUserInvalid && target instanceof HTMLElement && "validity" in target) {
        const el = target as HTMLSelectElement;
        const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
        st.hasInteracted = true;
        dirtyState.set(el, st);
        if (st.hasBlurred) {
          el.classList.toggle("user-invalid-fallback", !el.validity.valid);
        }
      }
      syncAria(target, true);
    };

    const onInvalid = (e: Event) => {
      const target = e.target;
      if (target instanceof HTMLElement) {
        if (!supportsUserInvalid && "validity" in target) {
          dirtyState.set(target, { hasInteracted: true, hasBlurred: true });
          target.classList.add("user-invalid-fallback");
        }
        announced.add(target);
        syncAria(target, false);
      }
    };

    const onReset = () => {
      setTimeout(() => {
        form.querySelectorAll("input, select, textarea").forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove("user-invalid-fallback");
          syncAria(el, false);
        });
      }, 0);
    };

    form.addEventListener("blur", onBlur, true);
    form.addEventListener("input", onInput);
    form.addEventListener("change", onChange, true);
    form.addEventListener("invalid", onInvalid, true);
    form.addEventListener("reset", onReset, true);

    return () => {
      clearTimeout(announceTimer);
      mutationObserver.disconnect();
      form.removeEventListener("blur", onBlur, true);
      form.removeEventListener("input", onInput);
      form.removeEventListener("change", onChange, true);
      form.removeEventListener("invalid", onInvalid, true);
      form.removeEventListener("reset", onReset, true);
      announcer.remove();
    };
  }, [formRef]);
}
