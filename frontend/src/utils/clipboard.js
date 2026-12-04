export async function copyToClipboard(text) {
  if (
    navigator.clipboard &&
    window.isSecureContext
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Try the fallback method.
    }
  }

  const previousFocus = document.activeElement;

  const textarea = document.createElement("textarea");

  textarea.value = text;
  textarea.setAttribute("readonly", "");

  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  textarea.style.opacity = "0";

  document.body.appendChild(textarea);

  try {
    textarea.focus();
    textarea.select();

    const copied = document.execCommand("copy");

    if (!copied) {
      throw new Error("Unable to copy link.");
    }
  } finally {
    textarea.remove();

    if (previousFocus instanceof HTMLElement) {
      previousFocus.focus();
    }
  }
}