/**
 * Hand-off between the intro and the page. The inline script in app/layout.tsx
 * sets <html data-intro="play"> on a first visit to the home page; everything
 * that wants to enter with the reveal waits on `onReveal`.
 */
const EVENT = "intro:reveal"
let revealed = false

export const INTRO_KEY = "introSeen"

export function introPending() {
    return document.documentElement.dataset.intro === "play" && !revealed
}

export function announceReveal() {
    revealed = true
    window.dispatchEvent(new Event(EVENT))
}

export function onReveal(callback: () => void) {
    if (!introPending()) {
        callback()
        return () => {}
    }
    window.addEventListener(EVENT, callback, { once: true })
    return () => window.removeEventListener(EVENT, callback)
}

/**
 * Runs before first paint, so it is a string and touches nothing but <html>.
 * The timeout frees the page if the bundle never arrives to finish the intro.
 */
export const introScript = `(function(){var d=document.documentElement,p=false;try{p=location.pathname==="/"&&!sessionStorage.getItem("${INTRO_KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}d.dataset.intro=p?"play":"done";if(p)setTimeout(function(){d.dataset.intro="done"},8000)})()`
