
// Theme Settings

const themeBtn = document.getElementById("themeBtn");

let savedTheme = localStorage.getItem("habitlyTheme");

if (!savedTheme) {
    savedTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).matches ? "dark" : "light";
}

document.documentElement.dataset.theme = savedTheme;
updateThemeButton();

function updateThemeButton() {
    const currentTheme = document.documentElement.dataset.theme;

    themeBtn.textContent = currentTheme === "dark" ? "☀️" : "🌙";

    themeBtn.setAttribute(
        "aria-label",
        currentTheme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode"
    );
}

themeBtn.addEventListener("click", function () {
    let currentTheme = document.documentElement.dataset.theme;

    let newTheme = currentTheme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = newTheme;

    localStorage.setItem("habitlyTheme", newTheme);

    updateThemeButton();
});


// Default Habits

const defaultHabits = [
    { id: 1, name: "Drink Water", icon: "💧", completedDates: [] },
    { id: 2, name: "Read 20 Pages", icon: "📚", completedDates: [] },
    { id: 3, name: "Morning Run", icon: "🏃", completedDates: [] },
    { id: 4, name: "Meditate", icon: "🧘", completedDates: [] },
    { id: 5, name: "Practice Coding", icon: "💻", completedDates: [] },
    { id: 6, name: "Sleep by 11 PM", icon: "😴", completedDates: [] }
];

let habits = JSON.parse(localStorage.getItem("habitlyHabits")) || defaultHabits;

let currentFilter = "all";

const habitList = document.getElementById("habitList");
const totalHabits = document.getElementById("totalHabits");
const completedHabits = document.getElementById("completedHabits");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const streakCount = document.getElementById("streakCount");


// Date Settings

function getToday() {
    return new Date().toLocaleDateString("en-CA");
}

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });


// Save Data

function saveHabits() {
    localStorage.setItem("habitlyHabits", JSON.stringify(habits));
}


// Check Completed Habits

function isCompleted(habit) {
    return habit.completedDates.includes(getToday());
}


// Display Habits

function showHabits() {
    habitList.innerHTML = "";

    let filteredHabits = habits.filter(function (habit) {

        if (currentFilter === "completed") {
            return isCompleted(habit);
        }

        if (currentFilter === "pending") {
            return !isCompleted(habit);
        }

        return true;
    });

    if (filteredHabits.length === 0) {
        habitList.innerHTML =
            '<p class="empty-message">No habits found. Add a new habit!</p>';
    }

    filteredHabits.forEach(function (habit) {

        let done = isCompleted(habit);

        let card = document.createElement("div");
        card.className = "habit-card" + (done ? " completed" : "");

        let info = document.createElement("div");
        info.className = "habit-info";

        let icon = document.createElement("span");
        icon.className = "habit-icon";
        icon.textContent = habit.icon;

        let name = document.createElement("span");
        name.className = "habit-name";
        name.textContent = habit.name;

        info.appendChild(icon);
        info.appendChild(name);

        let actions = document.createElement("div");
        actions.className = "habit-actions";

        let completeBtn = document.createElement("button");
        completeBtn.className = "complete-btn" + (done ? " done" : "");
        completeBtn.textContent = done ? "Completed ✓" : "Complete";

        completeBtn.addEventListener("click", function () {
            completeHabit(habit.id, completeBtn);
        });

        let deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.setAttribute("aria-label", "Delete " + habit.name);

        deleteBtn.addEventListener("click", function () {
            deleteHabit(habit.id);
        });

        actions.appendChild(completeBtn);
        actions.appendChild(deleteBtn);

        card.appendChild(info);
        card.appendChild(actions);

        habitList.appendChild(card);
    });

    updateStats();
    showChart();
}


// Complete Habit

function completeHabit(id, button) {

    let habit = habits.find(function (item) {
        return item.id === id;
    });

    if (!habit) return;

    let today = getToday();

    if (isCompleted(habit)) {
        habit.completedDates = habit.completedDates.filter(function (date) {
            return date !== today;
        });
    } else {
        habit.completedDates.push(today);
    }

    saveHabits();

    button.classList.add("pop");

    showHabits();
}


// Delete Habit

function deleteHabit(id) {

    habits = habits.filter(function (habit) {
        return habit.id !== id;
    });

    saveHabits();
    showHabits();
}


// Add Habit Modal

const modal = document.getElementById("habitModal");
const addHabitBtn = document.getElementById("addHabitBtn");
const closeModal = document.getElementById("closeModal");
const habitForm = document.getElementById("habitForm");

addHabitBtn.addEventListener("click", function () {
    modal.classList.add("show");
    document.getElementById("habitName").focus();
});

closeModal.addEventListener("click", function () {
    modal.classList.remove("show");
});

modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        modal.classList.remove("show");
    }
});

habitForm.addEventListener("submit", function (event) {

    event.preventDefault();

    let name = document.getElementById("habitName").value.trim();
    let icon = document.getElementById("habitIcon").value;

    if (name === "") {
        return;
    }

    let newHabit = {
        id: Date.now(),
        name: name,
        icon: icon,
        completedDates: []
    };

    habits.push(newHabit);

    saveHabits();
    showHabits();

    habitForm.reset();
    modal.classList.remove("show");
});


// Filters

document.querySelectorAll(".filter-btn").forEach(function (button) {

    button.addEventListener("click", function () {

        document.querySelectorAll(".filter-btn").forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        showHabits();
    });
});


// Update Statistics

function updateStats() {

    let total = habits.length;

    let completed = habits.filter(function (habit) {
        return isCompleted(habit);
    }).length;

    let percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalHabits.textContent = total;
    completedHabits.textContent = completed;
    progressPercent.textContent = percentage + "%";

    progressText.textContent = completed + " of " + total + " completed";

    progressFill.style.width = percentage + "%";

    updateStreak();
}


// Calculate Streak

function updateStreak() {

    let today = new Date();
    let streak = 0;

    while (true) {

        let date = new Date(today);
        date.setDate(date.getDate() - streak);

        let dateString = date.toLocaleDateString("en-CA");

        let completedToday = habits.length > 0 &&
            habits.every(function (habit) {
                return habit.completedDates.includes(dateString);
            });

        if (completedToday) {
            streak++;
        } else {
            break;
        }
    }

    let oldStreak = streakCount.textContent;

    streakCount.textContent = streak;

    if (oldStreak !== String(streak)) {
        streakCount.classList.remove("bump");

        void streakCount.offsetWidth;

        streakCount.classList.add("bump");
    }
}


// Weekly Chart

function showChart() {

    const weeklyChart = document.getElementById("weeklyChart");

    weeklyChart.innerHTML = "";

    let days = [];

    for (let i = 6; i >= 0; i--) {

        let date = new Date();
        date.setDate(date.getDate() - i);

        let dateString = date.toLocaleDateString("en-CA");

        let dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        let completed = habits.filter(function (habit) {
            return habit.completedDates.includes(dateString);
        }).length;

        let percentage = habits.length === 0
            ? 0
            : (completed / habits.length) * 100;

        days.push({
            name: dayName,
            completed: completed,
            height: percentage
        });
    }

    days.forEach(function (day) {

        let item = document.createElement("div");
        item.className = "chart-item";

        let number = document.createElement("small");
        number.textContent = day.completed;

        let bar = document.createElement("div");
        bar.className = "chart-bar";

        let dayName = document.createElement("span");
        dayName.textContent = day.name;

        item.appendChild(number);
        item.appendChild(bar);
        item.appendChild(dayName);

        weeklyChart.appendChild(item);

        requestAnimationFrame(function () {
            bar.style.height = Math.max(day.height, 3) + "%";
        });
    });
}


// Daily Quote

const quotes = [
    "Success is the sum of small efforts repeated every day.",
    "Don't stop until you are proud.",
    "Small progress is still progress.",
    "Make today count.",
    "Your only limit is your mind."
];

let todayNumber = new Date().getDate();

document.getElementById("dailyQuote").textContent =
    quotes[todayNumber % quotes.length];


// Initial Display

showHabits();
