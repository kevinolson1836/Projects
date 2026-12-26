/** Swaps an image for a short message if it can't be loaded. */
export function handleMissing(img: HTMLImageElement, name: string): void {
  const fail = () => {
    const msg = document.createElement('span');
    msg.className = 'image-missing';
    msg.textContent = `Could not load image: ${name}`;
    img.replaceWith(msg);
  };
  img.addEventListener('error', fail, { once: true });
  // It may have failed before this script ran, in which case there is no error event left to catch.
  if (img.src && img.complete && img.naturalWidth === 0) img.decode().catch(() => { if (img.isConnected) fail(); });
}
