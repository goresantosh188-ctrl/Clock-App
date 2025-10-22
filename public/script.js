const timeScreen = document.querySelector(".time-screen");
const stopwatchScreen = document.querySelector(".stopwatch-screen");
const timersScreen = document.querySelector(".timers-screen");
const timersTimerScreen = document.querySelector(".timers-timer-screen");

let currentScreen = "none";

let stopwatchTimer = null;
let stopwatchRunning = false;
let startTime = 0;
let elapsedTime = 0;

let id = 0;
let creatingTimer = false;

let seconds = 0;
let minutes = 0;
let hours = 0;

let timerTimer = null;
let timerRunning = false;
let timerOver = false;

let label = "";
let time = "";

let notificationAccessible = false;

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('serviceWorker.js');
}

document.querySelector(".time").addEventListener("click", event => {
    document.querySelector(".time.icon").style.transition = "background-color 1s ease";
    document.querySelector(".time.icon").style.backgroundColor = "rgb(100, 100, 100)";
    document.querySelector(".stopwatch.icon").style.backgroundColor = "grey";
    document.querySelector(".timers.icon").style.backgroundColor = "grey";
    timeScreen.style.visibility = "visible";
    timersScreen.style.visibility = "hidden";
    stopwatchScreen.style.visibility = "hidden";
    timersTimerScreen.style.visibility = "hidden";
    currentScreen = "Time screen";
});

document.querySelector(".stopwatch").addEventListener("click", event => {
    document.querySelector(".stopwatch.icon").style.transition = "background-color 1s ease";
    document.querySelector(".stopwatch.icon").style.backgroundColor = "rgb(100, 100, 100)";
    document.querySelector(".time.icon").style.backgroundColor = "grey";
    document.querySelector(".timers.icon").style.backgroundColor = "grey";
    stopwatchScreen.style.visibility = "visible";
    timersScreen.style.visibility = "hidden";
    timeScreen.style.visibility = "hidden";
    timersTimerScreen.style.visibility = "hidden";
    currentScreen = "Stopwatch screen";
});

document.querySelector(".timers").addEventListener("click", event => {
    document.querySelector(".timers.icon").style.transition = "background-color 1s ease";
    document.querySelector(".timers.icon").style.backgroundColor = "rgb(100, 100, 100)";
    document.querySelector(".time.icon").style.backgroundColor = "grey";
    document.querySelector(".stopwatch.icon").style.backgroundColor = "grey";
    timersScreen.style.visibility = "visible";
    stopwatchScreen.style.visibility = "hidden";
    timeScreen.style.visibility = "hidden";
    timersTimerScreen.style.visibility = "hidden";
    currentScreen = "Timers screen";
});

setInterval( () => {
    const date = new Date();
    let currentHours = date.getHours() > 12 ? (date.getHours() - 12) : date.getHours();
    let currentMinutes = date.getMinutes().toString().padStart(2, 0);
    let currentSeconds = date.getSeconds().toString().padStart(2, 0);
    let meridiem = date.getHours() >= 12 ? "PM" : "AM";
    document.querySelector(".time-screen-time").innerHTML = `<abbr title="${date}">${currentHours}:${currentMinutes}:${currentSeconds} ${meridiem}</abbr>`;
}, 1000);

document.querySelector(".stopwatch-screen-play").addEventListener("click", event => {
    if (currentScreen === "Stopwatch screen" && !stopwatchRunning) {
        stopwatchRunning = true;
        startTime = Date.now() - elapsedTime;
        stopwatchTimer = setInterval(() => {
            elapsedTime = Date.now() - startTime;

            let hours = Math.trunc(elapsedTime / 3600000).toString().padStart(2, 0);
            let minutes = Math.trunc(elapsedTime / 60000 % 60).toString().padStart(2, 0);
            let seconds = Math.trunc(elapsedTime / 1000 % 60).toString().padStart(2, 0);
            let milliseconds = Math.trunc(elapsedTime % 1000).toString().padStart(3, 0);

            document.querySelector(".stopwatch-screen-time").textContent = `${hours}:${minutes}:${seconds}.${milliseconds}`;
        }, 1);
    }
});

document.querySelector(".stopwatch-screen-pause").addEventListener("click", event => {
    if (currentScreen === "Stopwatch screen" && stopwatchRunning) {
        stopwatchRunning = false;
        elapsedTime = Date.now() - startTime;
        clearInterval(stopwatchTimer);
    }
});

document.querySelector(".stopwatch-screen-reset").addEventListener("click", event => {
    if (currentScreen === "Stopwatch screen") {
        document.querySelector(".stopwatch-screen-pause").click();
        startTime = 0;
        elapsedTime = 0;
        document.querySelector(".stopwatch-screen-time").textContent = "00:00:00.000";
    }
});

function addTimerFunctions() {
    const timers = document.querySelectorAll(".timer");
        if (timers.length > 0) {
            timers.forEach(timerElement => {
                timerElement.addEventListener("click", async event => {
                    if (event.target.matches("button.delete")) {
                        return;
                    }
                    event._target = event.target.classList.contains("timer") ? event.target : event.target.parentElement;
                    document.querySelector(".timers.icon").style.transition = "background-color 1s ease";
                    document.querySelector(".timers.icon").style.backgroundColor = "grey";
                    timersScreen.style.visibility = "hidden";
                    timersTimerScreen.style.visibility = "visible";

                    try {
                        const response = await fetch("http://localhost:3000/timers");
                        if (!response.ok) {
                            throw new Error(`HTTP ERROR STATUS CODE ${response.status}: ${response.statusText}`);
                        }
                        const data = await response.json();
                        for (const timer of data) {
                            if (timer.id === event._target.classList[1] - 1) {
                                document.querySelector(".timers-timer-screen-time").textContent = time = timer.time;
                                window.timerLabel = timer.name;
                            }
                        }
                    } catch (error) {
                        console.error(error);
                    }
                    
                })
            })
        }

    const buttons = document.querySelectorAll("button.delete");
        if (buttons.length > 0) {
            buttons.forEach(button => {
                button.addEventListener("click", async event => {
                    event._target = event.target.parentElement;
                    
                    const response = await fetch("http://localhost:3000/timers", {
                        method: "DELETE",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({  
                            name: event._target.querySelector(".heading").textContent,
                            id: event._target.classList[1] - 1,
                            time: event._target.querySelector(".time").textContent,
                            long: event._target.querySelector(".heading").classList.contains("long")    
                        })
                    })
                    if (!response.ok) {
                        throw new Error(`HTTP error! Status ${response.status}: ${response.statusText}`);
                    }
                    const getResponse = await fetch("http://localhost:3000/timers")
                    const data = await getResponse.json()
                    console.log(data)
                    await fetch("http://localhost:3000/timers", {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(
                            data.map((timer, index) => ({
                                ...timer,
                                id: index + 1
                            }))
                        )
                    })
                    id -= 1
                    updateTimers();
                })
            })
        }
}

document.querySelector(".timers-play").addEventListener("click", async event => {
    if (!timerRunning && !timerOver) {
        timerRunning = true;
        hours = document.querySelector(".timers-timer-screen-time").textContent.length >= 8 ? parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(0, 2)) : parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(0, 1));
        minutes = document.querySelector(".timers-timer-screen-time").textContent.length >= 8 ? parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(3, 5)) : parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(2, 4));
        seconds = document.querySelector(".timers-timer-screen-time").textContent.length >= 8 ? parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(6, 8)) : parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(5, 7));
        timerTimer = setInterval(async () => {
            seconds -= 1;
            if (seconds < 0) {
                seconds = 59;
                minutes -= 1;
            }
            if (minutes < 0) {
                minutes = 59;
                hours -= 1;
            }
            if (hours < 0) {
                try {
                    timerOver = true;
                    if (notificationAccessible) {
                        const registration = await navigator.serviceWorker.getRegistration();
                        if (registration) {
                            registration.showNotification("Hey, you!", {
                                body: window.timerLabel,
                                data: {
                                    url: "http://192.168.0.104:3000"
                                },
                                actions: [
                                    { action: "Snooze", title: "Snooze" },
                                    { action: "Dismiss", title: "Dismiss" }
                                ]
                            })
                        }
                        else {
                            console.error("Service worker registration not found");
                        }
                    }
                    else {
                        alarm.play();
                    }
                }
                catch (error) {
                    console.error(`Error waiting for service worker: ${error}`)
                }
                    window.alarm = new Audio("alarm.mp3");
                    window.alarmPlayer = setInterval(() => alarm.play(), 11000);
                document.querySelector(".timers-timer-screen-time").textContent = "0:00:00";
                clearInterval(timerTimer);
                hours = 0;
                minutes = 0;
                seconds = 0;
            }
            document.querySelector(".timers-timer-screen-time").textContent = `${hours}:${minutes.toString().padStart(2, 0)}:${seconds.toString().padStart(2, 0)}`;
        }, 1000);
    }
})
document.querySelector(".timers-pause").addEventListener("click", event => {
    if (timerRunning && !timerOver) {
        timerRunning = false;
        clearInterval(timerTimer);
    }
})

document.querySelector(".timers-reset").addEventListener("click", event => {
    document.querySelector(".timers-timer-screen-time").textContent = time;
    hours = document.querySelector(".timers-timer-screen-time").textContent.length >= 8 ? parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(0, 2)) : parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(0, 1));
    minutes = document.querySelector(".timers-timer-screen-time").textContent.length >= 8 ? parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(3, 5)) : parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(2, 4));
    seconds = document.querySelector(".timers-timer-screen-time").textContent.length >= 8 ? parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(6, 8)) : parseInt(document.querySelector(".timers-timer-screen-time").textContent.slice(5, 7));
    clearInterval(timerTimer);
    if (timerOver) {
        alarm.pause();
        clearInterval(alarmPlayer);
        timerOver = false;
    }
    timerRunning = false
})

async function updateTimers() {
    try {
        const response = await fetch("http://localhost:3000/timers");
        if (!response.ok) {
            throw new Error("Resource not found");
        }
        const data = await response.json();
        document.querySelector(".currentTimers").innerHTML = "";
        for (const timer of data) {
            document.querySelector(".currentTimers").innerHTML = timer.long 
                ? document.querySelector(".currentTimers").innerHTML + `<div class="timer ${timer.id + 1}"> 
                                                                            <h1 class="heading long">${timer.name}</h1>
                                                                            <h1 class="time">${timer.time}</h1>
                                                                            <button class="delete">❌</button>
                                                                        </div>` 
                : document.querySelector(".currentTimers").innerHTML + `<div class="timer ${timer.id + 1}"> 
                                                                            <h1 class="heading">${timer.name}</h1>
                                                                            <h1 class="time">${timer.time}</h1>
                                                                            <button class="delete">❌</button>
                                                                        </div>`;
        }
        addTimerFunctions();
    } catch (error) {
        console.error(error);
    }
};
updateTimers();

async function askNotificationPermission() {
    try {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            if (permission === "granted") {
                notificationAccessible = true;
            }
            else {
                notificationAccessible = false;
                window.alert(`Permission:  ${permission}`);
            }
        }
        else {
            window.alert("Notifications are not supported")
        }
    } catch (error) {
        console.error(`Error while asking for notification permission: ${error}`);
    }
}
askNotificationPermission();


document.querySelector(".timers-screen-createTimer").addEventListener("click", async event => {
    if (!creatingTimer) {
        document.querySelector(".currentTimers").innerHTML += `<div class="input-timer ${id + 1}"> 
                                                                            <input class="heading" value="Timer ${id + 1}" placeholder="Title">
                                                                            <span class="input-time">
                                                                                <input class="time-hour" type="number" value="0" min="00" max="12" placeholder="Hours">
                                                                                <input class="time-min" type="number" value="00" min="00" max="59" placeholder="Minutes">
                                                                                <input class="time-sec" type="number" value="00" min="00" max="59" placeholder="Seconds">
                                                                            </span>
                                                                            <input class="submit" type="submit" value="Submit">
                                                                            <input class="reset" type="reset" value="Reset">
                                                                            <button class="input delete">❌</button>
                                                                        </div>`;
        creatingTimer = true;
        id += 1;

        document.querySelector("input.heading").focus();
        document.querySelector("input.heading").select();

        document.querySelector("input.heading").addEventListener("focus", event => {
            event.target.select();
        })

        document.querySelector("input.heading").addEventListener("keydown", event => {
            if (event.key === 'Enter' && Boolean(event.target.value)) { 
                document.querySelector('.time-hour').focus();
            }
            else if (event.target.value.length > 16 && event.target.value.split(" ").length === 1) {
                event.target.value = event.target.value.split(event.target.value.charAt(event.target.value.length - 1)).join("");
                window.alert("Title cannot be longer than 16 characters. Also im pretty sure you're just spamming or you're space key is broken.");
            } 
            else if (event.target.value.length > 33) {
                event.target.value = event.target.value.split(event.target.value.charAt(event.target.value.length - 1)).join("");
                window.alert("Title cannot be longer than 33 characters. You're just straight up typing sentences at this point, or you are just spamming while pressing space every now and then. Eitherway, you're typing too much.");
            }
        })

        document.querySelector(".time-hour").addEventListener("focus", event => {
            document.querySelector('.time-hour').select();
        })
    
        document.querySelector(".time-hour").addEventListener("keydown", event => {
            if (event.key === 'Enter' && !isNaN(event.target.value)) { 
                document.querySelector('.time-min').focus();             
            }
        })

        document.querySelector(".time-hour").addEventListener("focusout", event => {
            event.target.value = event.target.value > 23 ? "23" : event.target.value.toString().padStart(1, 0);
        })

        document.querySelector(".time-min").addEventListener("focus", event => {
            document.querySelector('.time-min').select(); 
        })

        document.querySelector(".time-min").addEventListener("keydown", event => {
            if (event.key === "Enter" && !isNaN(event.target.value)) {    
                document.querySelector(".time-sec").focus();
            }
        })

        document.querySelector(".time-min").addEventListener("focusout", event => {
            event.target.value = event.target.value >= 60 ? "59" : event.target.value.toString().padStart(2, 0);
        })

        document.querySelector(".time-sec").addEventListener("focus", event => {
            document.querySelector(".time-sec").select();
        })

        document.querySelector(".time-sec").addEventListener("keydown", event => {
            if (event.key === "Enter") {
                document.querySelector(".submit").click();
            }
        })

        document.querySelector(".time-sec").addEventListener("focusout", event => {
            event.target.value = event.target.value >= 60 ? "59" : event.target.value.toString().padStart(2, 0);
        })

        document.querySelector(".submit").addEventListener("click", async event => {
            if (event.key === 'Enter' && !Boolean(document.querySelector("input.heading").value)) {
                document.querySelector("input.heading").focus();
                return;
            }
            else if (event.key === 'Enter' && !isNaN(document.querySelector(".time-hour").value)) {
                document.querySelector(".time-hour").focus();
                return;
            }
            else if (event.key === 'Enter' && !isNaN(document.querySelector(".time-min").value)) {
                document.querySelector(".time-min").focus();
                return;
            }
            else if (event.key === 'Enter' && !isNaN(document.querySelector(".time-sec").value)) { 
                document.querySelector(".time-sec").focus();
                return;
            }
            else if (document.querySelector(".time-hour").value === "0" && document.querySelector(".time-min").value === "00" && document.querySelector(".time-sec").value === "00") {
                window.alert("Please enter a valid time limit.");
                document.querySelector(".time-hour").focus();
                document.querySelector(".time-hour").select();
                return;
            }
            else {
                try {
                    const response = await fetch("http://localhost:3000/timers", {
                        method: "POST",
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            name: document.querySelector("input.heading").value,
                            id: id,
                            time: `${document.querySelector(".time-hour").value}:${document.querySelector(".time-min").value}:${document.querySelector(".time-sec").value}`,
                            long: document.querySelector("input.heading").value.length >= 13
                        })
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP error; status ${response.status}`);
                    }
                    creatingTimer = false;
                    updateTimers();
                    addTimerFunctions();
                } catch (error) {
                    console.error(error);
                }
            }
        })
        document.querySelector(".reset").addEventListener("click", event => {
            document.querySelector("input.heading").value = `Timer ${id}`;
            document.querySelector(".time-hour").value = "0";
            document.querySelector(".time-min").value = "00";
            document.querySelector(".time-sec").value = "00";
        })
    }
    else {
        window.alert("Cannot create more than one timer simultaneously.");
    }
}); 