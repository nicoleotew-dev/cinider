/** Full-screen helper shared by the Play buttons and the player. */
export function enterFullscreen() {
  const el = document.documentElement;
  try {
    const request = el.requestFullscreen || el.webkitRequestFullscreen;
    Promise.resolve(request?.call(el)).catch(() => {});
  } catch {
    /* the browser refused the request */
  }
}

/** Makes every click on a watch link go full screen — the click is the gesture
 *  the browser needs, and the app keeps full screen across the navigation. */
export function installPlayFullscreen() {
  const onClick = (event) => {
    const link = event.target?.closest?.('a[href^="/watch"]');
    if (link) enterFullscreen();
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}