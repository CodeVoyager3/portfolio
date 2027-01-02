// Touch helpers from beUI, used by components/motion/bookshelf.tsx.

/** Stops iOS's long-press callout and text selection on a surface that owns its gesture. */
export const TOUCH_GESTURE_CLASS = "select-none [-webkit-touch-callout:none]"

/** WebKit throws if the pointer is already gone, which would end the gesture with it. */
export function capturePointer(element: Element, pointerId: number) {
    try {
        element.setPointerCapture(pointerId)
    } catch {}
}

export function releasePointer(element: Element, pointerId: number) {
    try {
        if (element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId)
    } catch {}
}
