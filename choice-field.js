/**
 * Reusable, controlled Trofia list selector.
 *
 * The UMD module receives React explicitly and owns presentation state only.
 * The host remains responsible for the selected value and persistence.
 *
 * Presentation rule (the project-wide ChoiceField contract): lists with up to
 * five options and no per-option descriptions expand inline. Lists with more
 * than five options, or any option description, use the bottom sheet. A choice
 * is confirmation in both modes: selecting it updates the host and closes the
 * list immediately.
 *
 * @module ChoiceField
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChoiceFieldModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  function createChoiceField({ React }) {
    if (!React || typeof React.createElement !== "function" || typeof React.useState !== "function") {
      throw new TypeError("ChoiceField requires a React runtime");
    }

    function ChevronIcon() {
      return React.createElement("svg", {
        viewBox: "0 0 16 16",
        width: 18,
        height: 18,
        fill: "none",
        "aria-hidden": "true",
        focusable: "false"
      }, React.createElement("path", {
        d: "M3.75 6.25 8 10.15l4.25-3.9",
        stroke: "currentColor",
        strokeWidth: 1.35,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        vectorEffect: "non-scaling-stroke"
      }));
    }

    function SelectionIcon() {
      return React.createElement("svg", {
        viewBox: "0 0 20 20",
        width: 20,
        height: 20,
        fill: "none",
        "aria-hidden": "true",
        focusable: "false"
      }, React.createElement("path", {
        d: "M3.45 10.35 7.2 13.5C9.65 10.2 12.15 7.2 16.55 3.75",
        stroke: "currentColor",
        strokeWidth: 1.45,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        vectorEffect: "non-scaling-stroke"
      }));
    }

    function CloseIcon() {
      return React.createElement("svg", {
        viewBox: "0 0 16 16",
        width: 18,
        height: 18,
        fill: "none",
        "aria-hidden": "true",
        focusable: "false"
      }, React.createElement("path", {
        d: "m4.25 4.25 7.5 7.5m0-7.5-7.5 7.5",
        stroke: "currentColor",
        strokeWidth: 1.25,
        strokeLinecap: "round",
        vectorEffect: "non-scaling-stroke"
      }));
    }

    function normalizeOptions(options) {
      return (Array.isArray(options) ? options : []).map(option => {
        if (option && typeof option === "object") {
          const normalized = {
            value: String(option.value),
            label: String(option.label ?? option.value),
            disabled: !!option.disabled
          };
          const description = option.description == null ? "" : String(option.description).trim();
          const tone = option.tone == null ? "" : String(option.tone).trim().toLowerCase();
          if (description) normalized.description = description;
          if (/^[a-z0-9-]+$/.test(tone)) normalized.tone = tone;
          return normalized;
        }
        return { value: String(option), label: String(option), disabled: false };
      });
    }

    function resolveChoiceFieldMode(options) {
      const normalizedOptions = normalizeOptions(options);
      return normalizedOptions.length <= 5 && normalizedOptions.every(option => !option.description)
        ? "inline"
        : "sheet";
    }

    function ChoiceField({
      renderTrigger,
      radioSheet = false,
      id,
      label,
      value,
      options,
      onChange,
      placeholder = "—",
      helperText,
      closeLabel = "Close",
      disabled = false,
      required = false,
      name,
      describedBy,
      className,
      style
    }) {
      const generatedId = React.useId();
      const baseId = id || `choice-field-${generatedId.replace(/:/g, "")}`;
      const triggerId = `${baseId}-trigger`;
      const titleId = `${baseId}-title`;
      const helpId = helperText ? `${baseId}-help` : undefined;
      const listId = `${baseId}-listbox`;
      const normalizedOptions = normalizeOptions(options);
      const mode = radioSheet ? "sheet" : resolveChoiceFieldMode(normalizedOptions);
      const selectedIndex = normalizedOptions.findIndex(option => option.value === String(value));
      const selectedOption = selectedIndex >= 0 ? normalizedOptions[selectedIndex] : null;
      const [open, setOpen] = React.useState(false);
      const [activeIndex, setActiveIndex] = React.useState(Math.max(selectedIndex, 0));
      const triggerRef = React.useRef(null);
      const dialogRef = React.useRef(null);
      const modalRef = React.useRef(null);
      const optionRefs = React.useRef([]);

      React.useEffect(() => {
        if (!open || typeof document === "undefined") return undefined;
        const modal = modalRef.current;
        const previousOverflow = document.body.style.overflow;
        if (mode === "sheet") document.body.style.overflow = "hidden";
        if (modal && !modal.open) modal.showModal();
        const focusIndex = selectedIndex >= 0 ? selectedIndex : normalizedOptions.findIndex(option => !option.disabled);
        setActiveIndex(Math.max(focusIndex, 0));
        const frame = requestAnimationFrame(() => optionRefs.current[Math.max(focusIndex, 0)]?.focus());
        return () => {
          cancelAnimationFrame(frame);
          modal?.close();
          if (mode === "sheet") document.body.style.overflow = previousOverflow;
        };
      }, [open, mode]);

      function openField() {
        if (!disabled) setOpen(true);
      }

      function closeField({ restoreFocus = true } = {}) {
        setOpen(false);
        if (restoreFocus && typeof requestAnimationFrame === "function") {
          requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: radioSheet }));
        }
      }

      function selectOption(option) {
        if (option.disabled) return;
        if (typeof onChange === "function") onChange(option.value);
        closeField();
      }

      function moveFocus(fromIndex, direction) {
        if (!normalizedOptions.length) return;
        let nextIndex = fromIndex;
        do {
          nextIndex = (nextIndex + direction + normalizedOptions.length) % normalizedOptions.length;
        } while (normalizedOptions[nextIndex].disabled && nextIndex !== fromIndex);
        setActiveIndex(nextIndex);
        optionRefs.current[nextIndex]?.focus();
      }

      function handleOptionKeyDown(event, index, option) {
        if (event.key === "ArrowDown" || (radioSheet && event.key === "ArrowRight")) {
          event.preventDefault();
          moveFocus(index, 1);
        } else if (event.key === "ArrowUp" || (radioSheet && event.key === "ArrowLeft")) {
          event.preventDefault();
          moveFocus(index, -1);
        } else if (event.key === "Home" || event.key === "End") {
          event.preventDefault();
          const candidates = normalizedOptions
            .map((candidate, candidateIndex) => candidate.disabled ? -1 : candidateIndex)
            .filter(candidateIndex => candidateIndex >= 0);
          const nextIndex = event.key === "Home" ? candidates[0] : candidates[candidates.length - 1];
          if (nextIndex != null) {
            setActiveIndex(nextIndex);
            optionRefs.current[nextIndex]?.focus();
          }
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectOption(option);
        }
      }

      function handleDialogKeyDown(event) {
        if (event.key === "Escape") {
          event.preventDefault();
          closeField();
          return;
        }
        if (event.key !== "Tab" || !dialogRef.current) return;
        const focusable = Array.from(dialogRef.current.querySelectorAll(radioSheet ? "button:not(:disabled):not([tabindex='-1'])" : "button:not(:disabled)"));
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }

      function renderOption(option, index) {
        return React.createElement("button", {
          ref: node => { optionRefs.current[index] = node; },
          key: option.value,
          type: "button",
          role: radioSheet ? "radio" : "option",
          disabled: option.disabled,
          [radioSheet ? "aria-checked" : "aria-selected"]: option.value === String(value),
          tabIndex: index === activeIndex ? 0 : -1,
          "data-choice-field-option": "true",
          "data-choice-field-tone": option.tone || undefined,
          onFocus: () => setActiveIndex(index),
          onKeyDown: event => handleOptionKeyDown(event, index, option),
          onClick: () => selectOption(option)
        }, radioSheet ? React.createElement("span", { "aria-hidden":true, "data-choice-radio":true }) : option.tone ? React.createElement("span", {
          "data-choice-field-indicator": "true",
          "aria-hidden": "true"
        }) : null, React.createElement("span", {
          "data-choice-field-option-copy": "true"
        }, React.createElement("span", {
          "data-choice-field-option-label": "true"
        }, option.label), option.description ? React.createElement("span", {
          "data-choice-field-option-description": "true"
        }, option.description) : null), !radioSheet && option.value === String(value)
          ? React.createElement("span", { "data-choice-field-selection": "true" }, React.createElement(SelectionIcon))
          : null);
      }

      return React.createElement("div", {
        className,
        style,
        "data-choice-field": "true",
        "data-choice-field-mode": mode
      }, React.createElement("label", {
        htmlFor: triggerId,
        "data-choice-field-label": "true"
      }, label), React.createElement("button", {
        ref: triggerRef,
        id: triggerId,
        type: "button",
        disabled,
        "aria-haspopup": radioSheet ? "dialog" : "listbox",
        "aria-expanded": open,
        "aria-controls": open ? (radioSheet ? baseId+"-dialog" : listId) : undefined,
        "aria-describedby": describedBy,
        "data-choice-field-trigger": "true",
        onClick: () => open ? closeField({ restoreFocus: false }) : openField(),
        onKeyDown: event => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
            event.preventDefault();
            openField();
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            closeField();
          }
        }
      }, renderTrigger ? renderTrigger(selectedOption) : React.createElement("span", null, selectedOption ? selectedOption.label : placeholder), !renderTrigger && React.createElement("span", {
        "data-choice-field-chevron": "true"
      }, React.createElement(ChevronIcon))), name ? React.createElement("input", {
        type: "hidden",
        name,
        value: selectedOption ? selectedOption.value : "",
        required
      }) : null, open && mode === "inline" ? React.createElement("div", {
        id: listId,
        role: "listbox",
        "aria-labelledby": triggerId,
        "data-choice-field-options": "true",
        "data-choice-field-inline-options": "true",
        onKeyDown: event => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeField();
          }
        }
      }, normalizedOptions.map(renderOption)) : null, open && mode === "sheet" ? React.createElement(radioSheet ? "dialog" : "div", {
        ...(radioSheet ? {
          ref: modalRef, id:baseId+"-dialog", "aria-labelledby":titleId, "data-radio-sheet":true,
          onCancel:event=>{event.preventDefault(); closeField();}
        } : {}),
        "data-choice-field-overlay": "true",
        onMouseDown: event => {
          if (event.target === event.currentTarget) {
            if (radioSheet) event.preventDefault();
            closeField();
          }
        }
      }, React.createElement("section", {
        ref: dialogRef,
        role: radioSheet ? undefined : "dialog",
        "aria-modal": radioSheet ? undefined : "true",
        "aria-labelledby": titleId,
        "aria-describedby": helpId,
        "data-choice-field-sheet": "true",
        onKeyDown: handleDialogKeyDown
      }, radioSheet ? React.createElement("button", {
        type:"button", "data-choice-field-close":"true", "aria-label":closeLabel,
        onClick:()=>closeField()
      }, React.createElement("span", {"data-choice-field-handle":"true","aria-hidden":true})) : React.createElement("div", {
        "data-choice-field-handle": "true",
        "aria-hidden": "true"
      }), React.createElement("div", {
        "data-choice-field-heading": "true"
      }, React.createElement("div", null, React.createElement("h2", {
        id: titleId
      }, label), helperText ? React.createElement("p", {
        id: helpId
      }, helperText) : null), !radioSheet && React.createElement("button", {
        type: "button",
        "aria-label": closeLabel,
        "data-choice-field-close": "true",
        onClick: () => closeField()
      }, React.createElement(CloseIcon))), React.createElement("div", {
        id: listId,
        role: radioSheet ? "radiogroup" : "listbox",
        "aria-labelledby": titleId,
        "data-choice-field-options": "true"
      }, normalizedOptions.map(renderOption)))) : null);
    }

    return { ChoiceField, normalizeOptions, resolveChoiceFieldMode };
  }

  return { createChoiceField };
});
