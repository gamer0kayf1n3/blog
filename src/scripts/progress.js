var READING_PROGRESS_DEBUG = false;
var deblogs = false;
if (READING_PROGRESS_DEBUG) {
    var div = document.createElement("div")
    div.style = "position: fixed;top: 0;left: 0;background-color: var(--background, black);padding: 10px;z-index:100;"
    div.innerHTML = `        <p id="document-hidden">document.hidden = false</p>
        <p id="document-focus">focused = true</p>
        <p id="document-event"></p>
        <p id="document-event-timeout"></p>
        <p id="document-ghost-buffer"></p>
        <p id="document-stopwatch"></p>
        <p id="document-stopwatch-sent"></p>
        <p id="document-preblurstreak"></p>
        <p id="document-idle-for-blur"></p>
        <p id="document-idle-ghost-buffer"></p>
        <p id="document-cangetcredit"></p>
        <p id="document-inwindowforcredit"></p>`
    document.body.appendChild(div)
}
var focused = true;
var lastEvent = new Date();
var now = new Date();

document.addEventListener("visibilitychange", () => {
    if (READING_PROGRESS_DEBUG) document.getElementById("document-hidden").innerText = `document.hidden = ${document.visibilityState}`
})
window.addEventListener("focus", () => {
    focused = true;
    if (READING_PROGRESS_DEBUG) document.getElementById("document-focus").innerText = `focused = ${focused}`
})
window.addEventListener("blur", () => {
    focused = false
    if (READING_PROGRESS_DEBUG) document.getElementById("document-focus").innerText = `focused = ${focused}`
})

const updateLastEvent = () => {
    lastEvent = new Date();
}
window.addEventListener("mousemove", updateLastEvent)

window.addEventListener("keydown", updateLastEvent)

window.addEventListener("scroll", updateLastEvent)

window.addEventListener("mousedown", updateLastEvent)

window.addEventListener("click", updateLastEvent)

window.addEventListener("dblclick", updateLastEvent)

window.addEventListener("contextmenu", updateLastEvent)

window.addEventListener("touchstart", updateLastEvent)

window.addEventListener("touchmove", updateLastEvent)

window.addEventListener("wheel", updateLastEvent)

window.addEventListener("selectionchange", updateLastEvent)
const IDLE_LIMIT = 60000;
const INTERACTION_IDLE_LIMIT = 3000;
const BLUR_GRACE = 30000;
const MIN_STREAK = 15000;
const RESUME_WINDOW = 15000;
const MAX_IDLE_BUFFER = 60000;

const POLLING_RATE = 100;
const MULTIPLIER = 1;
const RATE = POLLING_RATE * MULTIPLIER;

var STOPWATCH = 0;
var GHOST_BUFFER = 0;
var IDLE_GHOST_BUFFER = 0;
var PREBLURSTREAK = 0;
var IDLE_FOR_BLUR = 0;
var POLL_SERVER_EVERY = 2000;
var POLL_SERVER_EVERY_MAX = 10000;

function pollAlgorithm(currentPollTime) {
    if (currentPollTime > POLL_SERVER_EVERY_MAX) return POLL_SERVER_EVERY_MAX
    return Math.min(currentPollTime * 1.5, 10000);
}

var idle = false;
var unFocusedIdle = false;
var delta = 0;
var canGetGhostCredit = false;
var inWindowForGhostCredit = false;
var timeSinceRequest = 0;

setInterval(async () => {
    //lastEvent = new Date();   
    now = new Date();

    delta = (now - lastEvent) * MULTIPLIER;
    idle = delta > IDLE_LIMIT;
    unFocusedIdle = delta > INTERACTION_IDLE_LIMIT;
    canGetGhostCredit = PREBLURSTREAK >= MIN_STREAK;
    inWindowForGhostCredit = IDLE_FOR_BLUR <= BLUR_GRACE;
    if (READING_PROGRESS_DEBUG) document.getElementById("document-event").innerText = `lastEvent = ${delta}`
    if (READING_PROGRESS_DEBUG) document.getElementById("document-event-timeout").innerText = `IDLE = ${idle}`

    if (document.hidden) {
        GHOST_BUFFER = 0
        PREBLURSTREAK = 0
        IDLE_FOR_BLUR = 0
    } else if (focused) {
        IDLE_FOR_BLUR = 0
        if (!idle) {
            STOPWATCH += IDLE_GHOST_BUFFER
            timeSinceRequest += IDLE_GHOST_BUFFER
            PREBLURSTREAK += IDLE_GHOST_BUFFER
            IDLE_GHOST_BUFFER = 0
            STOPWATCH += RATE
            timeSinceRequest += RATE
            PREBLURSTREAK += RATE

        } else {
            IDLE_GHOST_BUFFER = Math.min(IDLE_GHOST_BUFFER + RATE, MAX_IDLE_BUFFER)
        }

        if (GHOST_BUFFER > 0) {
            if (!idle) {
                STOPWATCH += GHOST_BUFFER
                timeSinceRequest += GHOST_BUFFER
            }
            GHOST_BUFFER = 0
        }
    } else {
        IDLE_FOR_BLUR += RATE
        if (!unFocusedIdle) {
            STOPWATCH += RATE + GHOST_BUFFER
            timeSinceRequest += RATE + GHOST_BUFFER
            PREBLURSTREAK += RATE + GHOST_BUFFER
            GHOST_BUFFER = 0
            IDLE_FOR_BLUR = 0
        }
        else if (canGetGhostCredit && inWindowForGhostCredit) {
            GHOST_BUFFER += RATE
        } else {
            if (deblogs) console.log("zeroed from outside window")

            GHOST_BUFFER = 0
            PREBLURSTREAK = 0
        }
    }

    if (timeSinceRequest > POLL_SERVER_EVERY) {
        try {
            await makeViewRequest(getArticleId(), timeSinceRequest, getScrollPercent());
            POLL_SERVER_EVERY = pollAlgorithm(POLL_SERVER_EVERY)
            timeSinceRequest = 0
        } catch (e) {
            console.error("Request failed.")
        }

    }

    if (READING_PROGRESS_DEBUG) document.getElementById("document-ghost-buffer").innerText = `GHOST_BUFFER: ${GHOST_BUFFER / 1000}s`
    if (READING_PROGRESS_DEBUG) document.getElementById("document-preblurstreak").innerText = `PREBLURSTREAK: ${PREBLURSTREAK / 1000}s`
    if (READING_PROGRESS_DEBUG) document.getElementById("document-idle-for-blur").innerText = `IDLE-FOR-BLUR: ${IDLE_FOR_BLUR / 1000}s`
    if (READING_PROGRESS_DEBUG) document.getElementById("document-idle-ghost-buffer").innerText = `IDLE-GHOST-BUFFER: ${IDLE_GHOST_BUFFER / 1000}s`
    if (READING_PROGRESS_DEBUG) document.getElementById("document-cangetcredit").innerText = `canGetGhostCredit: ${canGetGhostCredit}`
    if (READING_PROGRESS_DEBUG) document.getElementById("document-inwindowforcredit").innerText = `inWindowForGhostCredit: ${inWindowForGhostCredit}`
    if (READING_PROGRESS_DEBUG) document.getElementById("document-stopwatch").innerText = `STOPWATCH: ${STOPWATCH / 1000}s`
    if (READING_PROGRESS_DEBUG) document.getElementById("document-stopwatch-sent").innerText = `timeSinceRequest: ${timeSinceRequest / 1000}s`
}, POLLING_RATE)

function getScrollPercent() {
    const scrollTop = window.scrollY;
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollableHeight <= 0) {
        return 100;
    }

    return Math.min(100, Math.round((scrollTop / scrollableHeight) * 100));
}

async function makeViewRequest(article_id, engaged_seconds, scroll_state) {
    const response = await fetch("/api/view", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'credentials': 'include'
        },
        body: JSON.stringify({ "article_id": article_id, "engaged_seconds": engaged_seconds, "scroll_state": scroll_state })
    });

    if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const result = await response.text();
    console.log('Success:', result);

}

function getArticleId() {
    return document.querySelector("article").id
}