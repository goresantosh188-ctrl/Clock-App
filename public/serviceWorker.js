self.addEventListener('install', async event => {
    event.waitUntil( async () => {
        const myCache = await caches.open('my-cache')
        await myCache.addAll([
            '/index.html',
            '/style.css',
            '/script.js'
        ]);
    });
    self.skipWaiting();
    console.log('Service worker installed');
});
  
  self.addEventListener('activate', event => {
    event.waitUntil(clients.claim());
    console.log('Service worker activated');
  });
  

self.addEventListener("notificationclick", event => {
    console.log(`Notification click event listener has been fired.\nAction: ${event.action}`);
    if (event.action === "Snooze") {
        console.log("Snoozing...");
        setTimeout(async () => {
            console.log("Snooze timeout over")
            const registration = await navigator.serviceWorker.register("serviceWorker.js");
            console.log("Checking if registration exists...")
            if (registration) {
                console.log("Registration exists. Sending notification");
                registration.showNotification("Hey, you!", {
                    body: window.timerLabel,
                    data: {
                        url: "http://192.168.0.104:3000"
                    },
                    actions: [
                        { action: "Snooze", title: "Snooze" },
                        { action: "Dismiss", title: "Dismiss" }
                    ]
                });
                console.log("Notification sent")
                window.alarmPlayer = setInterval(window.alarm.play(), 11000);           
            }
        }, 300000);
        console.log("Snoozed!")
    }
    else if (event.action === "Dismiss") {
        console.log("Dismissing");
        void(0);
    }
    window.alarm.pause();
    clearInterval(window.alarmPlayer);

    console.log("Focusing on the window...");
    window.focus();
    console.log("Focused");
})