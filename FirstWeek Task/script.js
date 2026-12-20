
// Getting HTML elements
let habitForm = document.getElementById("habitForm");
let habitName = document.getElementById("habitName");
let habitEmoji = document.getElementById("habitEmoji");
let habitList = document.getElementById("habitList");
let message = document.getElementById("message");

let doneToday = document.getElementById("doneToday");
let bestStreak = document.getElementById("bestStreak");
let thisWeek = document.getElementById("thisWeek");
let weeklyChart = document.getElementById("weeklyChart");


// Show current date
let today = getDateString(0);

document.getElementById("currentDate").textContent =
    new Date().toDateString();


// Get saved habits
let habits = [];

try {
    habits = JSON.parse(localStorage.getItem("habitlyHabits")) || [];
} catch (error) {
    habits = [];
}


// Save habits in localStorage
function saveHabits() {
    try {
        localStorage.setItem("habitlyHabits", JSON.stringify(habits));
    } catch (error) {
        message.textContent = "Unable to save data.";
    }
}


// Get date
function getDateString(daysAgo) {
    let date = new Date();
    date.setDate(date.getDate() - daysAgo);

    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}


// Calculate habit streak
function calculateStreak(completedDates) {

    let streak = 0;
    let startDay = 0;

    // If today is not completed, start from yesterday
    if (!completedDates.includes(today)) {
        startDay = 1;
    }

    for (let i = startDay; ; i++) {

        let date = getDateString(i);

        if (completedDates.includes(date)) {
            streak++;
        } else {
            break;
        }
    }

    return streak;
}


// Add new habit
habitForm.addEventListener("submit", function(event) {

    event.preventDefault();

    let name = habitName.value.trim();
    let emoji = habitEmoji.value;

    message.textContent = "";

    if (name === "") {
        message.textContent = "Please enter habit name.";
        return;
    }

    // Check if habit already exists
    let alreadyExists = habits.some(function(habit) {
        return habit.name.toLowerCase() === name.toLowerCase();
    });

    if (alreadyExists) {
        message.textContent = "This habit already exists.";
        return;
    }

    let newHabit = {
        id: Date.now(),
        name: name,
        emoji: emoji,
        completedDates: []
    };

    habits.push(newHabit);

    saveHabits();

    habitName.value = "";

    renderHabits();
});


// Complete habit
function completeHabit(id) {

    let habit = habits.find(function(item) {
        return item.id === id;
    });

    if (habit.completedDates.includes(today)) {

        // Remove today's date
        habit.completedDates = habit.completedDates.filter(function(date) {
            return date !== today;
        });

    } else {

        // Add today's date
        habit.completedDates.push(today);

    }

    saveHabits();
    renderHabits();
}


// Delete habit
function deleteHabit(id) {

    let confirmDelete = confirm("Do you want to delete this habit?");

    if (confirmDelete) {

        habits = habits.filter(function(habit) {
            return habit.id !== id;
        });

        saveHabits();
        renderHabits();
    }
}


// Selected filter
let currentFilter = "all";


// Display all habits
function renderHabits() {

    habitList.innerHTML = "";

    let filteredHabits = habits;

    // Apply filter
    if (currentFilter === "done") {

        filteredHabits = habits.filter(function(habit) {
            return habit.completedDates.includes(today);
        });

    } else if (currentFilter === "pending") {

        filteredHabits = habits.filter(function(habit) {
            return !habit.completedDates.includes(today);
        });
    }


    if (filteredHabits.length === 0) {

        if (habits.length === 0) {
            habitList.innerHTML =
                '<div class="empty">No habits yet. Add your first habit! 🌱</div>';
        } else {
            habitList.innerHTML =
                '<div class="empty">No habits found.</div>';
        }

    }


    filteredHabits.forEach(function(habit) {

        let isDone = habit.completedDates.includes(today);

        let streak = calculateStreak(habit.completedDates);

        let card = document.createElement("div");
        card.className = "habit-card";

        let title = document.createElement("h3");

        let emoji = document.createElement("span");
        emoji.className = "habit-emoji";
        emoji.textContent = habit.emoji;

        title.appendChild(emoji);
        title.appendChild(document.createTextNode(habit.name));

        let streakText = document.createElement("p");
        streakText.className = "streak";
        streakText.textContent = "🔥 " + streak + " Day Streak";

        let actions = document.createElement("div");
        actions.className = "habit-actions";

        let completeButton = document.createElement("button");
        completeButton.className = "complete-btn";

        if (isDone) {
            completeButton.textContent = "✓ Completed";
            completeButton.classList.add("completed");
        } else {
            completeButton.textContent = "Complete";
        }

        completeButton.addEventListener("click", function() {
            completeHabit(habit.id);
        });

        let deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteHabit(habit.id);
        });

        actions.appendChild(completeButton);
        actions.appendChild(deleteButton);

        card.appendChild(title);
        card.appendChild(streakText);
        card.appendChild(actions);

        habitList.appendChild(card);

    });

    updateStats();
    createWeeklyChart();
}


// Update summary statistics
function updateStats() {

    // Count completed habits today
    let completed = habits.filter(function(habit) {
        return habit.completedDates.includes(today);
    }).length;

    doneToday.textContent = completed + "/" + habits.length;


    // Find highest streak
    let highest = 0;

    habits.forEach(function(habit) {

        let streak = calculateStreak(habit.completedDates);

        if (streak > highest) {
            highest = streak;
        }

    });

    bestStreak.textContent = highest + " Days";


    // Calculate weekly percentage
    let totalCompleted = 0;

    habits.forEach(function(habit) {

        for (let i = 0; i < 7; i++) {

            let date = getDateString(i);

            if (habit.completedDates.includes(date)) {
                totalCompleted++;
            }
        }

    });

    let totalDays = habits.length * 7;

    if (totalDays === 0) {
        thisWeek.textContent = "0%";
    } else {

        let percentage = Math.round(
            (totalCompleted / totalDays) * 100
        );

        thisWeek.textContent = percentage + "%";
    }
}


// Create weekly chart
function createWeeklyChart() {

    weeklyChart.innerHTML = "";

    for (let i = 6; i >= 0; i--) {

        let dateString = getDateString(i);

        let date = new Date(dateString + "T12:00:00");

        let dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        let completed = 0;

        habits.forEach(function(habit) {

            if (habit.completedDates.includes(dateString)) {
                completed++;
            }

        });

        let percentage = 0;

        if (habits.length > 0) {
            percentage = Math.round(
                (completed / habits.length) * 100
            );
        }

        let barItem = document.createElement("div");
        barItem.className = "bar-item";

        let percentText = document.createElement("span");
        percentText.className = "bar-percent";
        percentText.textContent = percentage + "%";

        let bar = document.createElement("div");
        bar.className = "bar";

        bar.style.height = percentage + "%";

        // Highlight today's bar
        if (i === 0) {
            bar.classList.add("today");
        }

        let dayText = document.createElement("span");
        dayText.className = "day";
        dayText.textContent = dayName;

        barItem.appendChild(percentText);
        barItem.appendChild(bar);
        barItem.appendChild(dayText);

        weeklyChart.appendChild(barItem);
    }
}


// Filter buttons
let filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderHabits();
    });

});


// Daily quote
async function loadQuote() {

    let quote = document.getElementById("dailyQuote");

    let quotes = [
        "Small steps lead to big success.",
        "Never stop learning and growing.",
        "Believe in yourself.",
        "Every day is a new opportunity.",
        "Work hard and stay positive."
    ];

    quote.textContent = "Loading...";

    try {

        let response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Quote not found");
        }

        let data = await response.json();

        quote.textContent = data.quote + " - " + data.author;

    } catch (error) {

        let random = Math.floor(Math.random() * quotes.length);

        quote.textContent = quotes[random];

    }
}


// Run the functions
renderHabits();
loadQuote();
