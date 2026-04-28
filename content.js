console.log("Auto Lecture Extension Loaded");

// ===== CREATE START BUTTON =====
function createStartButton() {
    const btn = document.createElement("button");

    btn.innerText = "▶ Start Auto Mode";
    btn.style.position = "fixed";
    btn.style.top = "20px";
    btn.style.right = "20px";
    btn.style.zIndex = "9999";
    btn.style.padding = "10px 15px";
    btn.style.background = "#ff0000";
    btn.style.color = "#fff";
    btn.style.border = "none";
    btn.style.borderRadius = "8px";
    btn.style.cursor = "pointer";

    document.body.appendChild(btn);

    btn.addEventListener("click", () => {
        console.log("User activated auto mode");
        btn.remove();
        startAutomation();
    });
}

// ===== YOUTUBE CONTROL =====
function controlYouTube(iframe) {
    if (!iframe) return;

    // Enable API
    if (!iframe.src.includes("enablejsapi=1")) {
        iframe.src += (iframe.src.includes("?") ? "&" : "?") + "enablejsapi=1&mute=1";
        return;
    }

    function sendCommand(func, args = []) {
        if (!iframe.contentWindow) return;

        iframe.contentWindow.postMessage(JSON.stringify({
            event: "command",
            func,
            args
        }), "*");
    }

    // 🔥 Immediate play
    setTimeout(() => {
        console.log("Force play new video");
        sendCommand("playVideo");
        sendCommand("setPlaybackRate", [2]);
    }, 1000);

    // 🔁 Keep control
    let ytInterval = setInterval(() => {
        if (!document.body.contains(iframe)) {
            clearInterval(ytInterval);
            return;
        }

        sendCommand("playVideo");
        sendCommand("setPlaybackRate", [2]);

    }, 2000);
}

// ===== YOUTUBE END DETECTION =====
setInterval(() => {
    const iframe = document.querySelector("iframe[src*='youtube.com']");
    if (!iframe || !iframe.contentWindow) return;

    iframe.contentWindow.postMessage(JSON.stringify({
        event: "command",
        func: "getPlayerState",
        args: []
    }), "*");

}, 3000);

window.addEventListener("message", (event) => {
    try {
        const data = JSON.parse(event.data);

        if (data.info === 0) {
            console.log("Video ended detected via API");
            goToNextLecture();
        }
    } catch (e) {}
});

// ===== HTML VIDEO CONTROL =====
function controlHTMLVideo(video) {
    video.muted = true;
    video.playbackRate = 2.0;

    video.play().catch(() => {});

    setInterval(() => {
        if (video.paused && !video.ended) {
            video.play().catch(() => {});
        }

        if (video.playbackRate !== 2.0) {
            video.playbackRate = 2.0;
        }
    }, 2000);

    video.addEventListener("ended", goToNextLecture);
}

// ===== NEXT LECTURE + WEEK NAVIGATION =====
function goToNextLecture() {
    console.log("Trying next lecture...");

    let lectures = Array.from(
        document.querySelectorAll("div.flex.flex-col.gap-1")
    );

    if (lectures.length === 0) {
        console.log("No lectures found");
        return;
    }

    let currentIndex = lectures.findIndex(el =>
        el.className.includes("bg-primary") ||
        el.className.includes("border")
    );

    if (currentIndex === -1) {
        console.log("Could not detect current lecture");
        return;
    }

    console.log("Current index:", currentIndex);

    // NEXT IN SAME WEEK
    if (currentIndex < lectures.length - 1) {
        console.log("Clicking next lecture");
        lectures[currentIndex + 1].click();
        return;
    }

    console.log("End of week → moving to next week");

    let weekButtons = Array.from(document.querySelectorAll("h3 button"));

    let currentWeekIndex = weekButtons.findIndex(btn =>
        btn.getAttribute("aria-expanded") === "true"
    );

    if (currentWeekIndex === -1) {
        console.log("Current week not found");
        return;
    }

    let nextWeekBtn = weekButtons[currentWeekIndex + 1];

    if (!nextWeekBtn) {
        console.log("No next week");
        return;
    }

    console.log("Opening next week");
    nextWeekBtn.click();

    setTimeout(() => {
        let newLectures = Array.from(
            document.querySelectorAll("div.flex.flex-col.gap-1")
        );

        if (newLectures.length > 0) {
            console.log("Starting first lecture of next week");
            newLectures[0].click();
        }
    }, 1500);
}

// ===== START AUTOMATION =====
function startAutomation() {
    const interval = setInterval(() => {
        const iframe = document.querySelector("iframe[src*='youtube.com']");
        const video = document.querySelector("video");

        if (iframe) {
            console.log("Controlling YouTube");
            controlYouTube(iframe);
            clearInterval(interval);
        }

        if (video) {
            console.log("Controlling HTML video");
            controlHTMLVideo(video);
            clearInterval(interval);
        }

    }, 1000);
}

// ===== AUTO RE-INITIALIZE (ONLY ONE VERSION) =====
let lastIframeSrc = "";

setInterval(() => {
    const iframe = document.querySelector("iframe[src*='youtube.com']");
    const video = document.querySelector("video");

    if (iframe && iframe.src !== lastIframeSrc) {
        console.log("New video detected → re-initializing");

        lastIframeSrc = iframe.src;

        setTimeout(() => {
            controlYouTube(iframe);
        }, 1200);
    }

    if (video && !video.dataset.initialized) {
        video.dataset.initialized = "true";
        controlHTMLVideo(video);
    }

}, 1500);

// ===== INIT =====
createStartButton();