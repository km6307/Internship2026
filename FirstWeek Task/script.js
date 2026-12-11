
// Today's Date
let today = new Date().toLocaleDateString("en-CA");

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });


// Default Habits
let habits = [
    {
        id: 1,
        name: "Drink water",
        emoji: "💧",
        completedDates: []
    },
    {
        id: 2,
        name: "Read 20 pages",
        emoji: "📚",
        completedDates: []
    },
    {
        id: 3,
        name: "Morning run",
        emoji: "🏃",
        completedDates: []
    },
    {
        id: 4,
        name: "Meditate",
        emoji: "🧘",
        completedDates: []
    },
    {
        id: 5,
        name: "Practice coding",
        emoji: "💻",
        completedDates: []
    },
    {
        id: 6,
        name: "Sleep by 11 PM",
        emoji: "😴",
        completedDates: []
    }
];


// Load Data from localStorage
try {

    let savedHabits = localStorage.getItem("habits");

    if (savedHabits !== null) {

        let data = JSON.parse(savedHabits);

        if (Array.isArray(data) && data.every(h =>
            h && Number.isFinite(h.id) &&
            typeof h.name === "string" &&
            typeof h.emoji === "string" &&
            Array.isArray(h.completedDates) &&
            h.completedDates.every(d => typeof d === "string")
        )) {
            habits = data;
        }
    }

} catch (error) {

    console.log("Error loading data");

}


// Save Data
function saveHabits() {

    try {

        localStorage.setItem("habits", JSON.stringify(habits));

    } catch (error) {

        console.log("Error saving data");
        showMessage("Data could not be saved!");

    }

}


// Show Message
function showMessage(text) {

    document.getElementById("message").textContent = text;

}


// Select Emoji
let selectedEmoji = "🌱";

let emojiButtons = document.querySelectorAll(".emoji-btn");

emojiButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        emojiButtons.forEach(function(btn) {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");

        selectedEmoji = button.textContent;

    });

});


// Render Habits
function renderHabits() {

    let habitGrid = document.getElementById("habitGrid");

    habitGrid.innerHTML = "";

    if (habits.length === 0) {

        habitGrid.innerHTML = `
            <div class="empty-state">
                <h3>No habits yet! 🌱</h3>
                <p>Add your first habit.</p>
            </div>
        `;

    } else {

        habits.forEach(function(habit) {

            let completed = habit.completedDates.includes(today);

            let card = document.createElement("article");
            card.className = "habit-card";

            let emoji = document.createElement("span");
            emoji.className = "habit-emoji";
            emoji.textContent = habit.emoji;

            let name = document.createElement("h3");
            name.className = "habit-name";
            name.textContent = habit.name;

            let status = document.createElement("p");
            status.className = "streak";

            if (completed) {
                status.textContent = "Completed today ✓";
            } else {
                status.textContent = "Not completed today";
            }

            let actions = document.createElement("div");
            actions.className = "habit-actions";

            let completeBtn = document.createElement("button");
            completeBtn.className = "btn complete-btn";

            if (completed) {
                completeBtn.textContent = "✓ Completed";
                completeBtn.classList.add("done");
            } else {
                completeBtn.textContent = "Complete";
            }

            completeBtn.addEventListener("click", function() {
                completeHabit(habit.id);
            });

            let deleteBtn = document.createElement("button");
            deleteBtn.className = "btn delete-btn";
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", function() {
                deleteHabit(habit.id);
            });

            actions.appendChild(completeBtn);
            actions.appendChild(deleteBtn);

            card.appendChild(emoji);
            card.appendChild(name);
            card.appendChild(status);
            card.appendChild(actions);

            habitGrid.appendChild(card);

        });

    }

    updateStats();

}


// Add New Habit
document.getElementById("habitForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let input = document.getElementById("habitInput");

    let habitName = input.value.trim();

    if (habitName === "") {

        showMessage("Please enter habit name!");
        return;

    }

    let alreadyExists = habits.some(function(habit) {
        return habit.name.toLowerCase() === habitName.toLowerCase();
    });

    if (alreadyExists) {

        showMessage("This habit already exists!");
        return;

    }

    let newHabit = {

        id: Date.now(),
        name: habitName,
        emoji: selectedEmoji,
        completedDates: []

    };

    habits.push(newHabit);

    saveHabits();

    renderHabits();

    input.value = "";

    showMessage("Habit added successfully!");

});


// Complete and Undo Habit
function completeHabit(id) {

    habits.forEach(function(habit) {

        if (habit.id === id) {

            if (habit.completedDates.includes(today)) {

                // Undo
                habit.completedDates =
                    habit.completedDates.filter(function(date) {
                        return date !== today;
                    });

            } else {

                // Complete
                habit.completedDates.push(today);

            }

        }

    });

    saveHabits();

    renderHabits();

}


// Delete Habit
function deleteHabit(id) {

    let answer = confirm("Do you want to delete this habit?");

    if (answer === true) {

        habits = habits.filter(function(habit) {
            return habit.id !== id;
        });

        saveHabits();

        renderHabits();

        showMessage("Habit deleted successfully!");

    }

}


// Update Summary
function updateStats() {

    let completed = 0;

    habits.forEach(function(habit) {

        if (habit.completedDates.includes(today)) {
            completed++;
        }

    });

    let total = habits.length;

    let percentage = 0;

    if (total > 0) {
        percentage = Math.round((completed / total) * 100);
    }

    document.getElementById("doneToday").textContent =
        completed + "/" + total;

    document.getElementById("totalHabits").textContent = total;

    document.getElementById("progress").textContent =
        percentage + "%";

}


// Daily Quote
async function loadQuote() {

    let quoteText = document.getElementById("quoteText");
    let quoteAuthor = document.getElementById("quoteAuthor");

    quoteText.textContent = "Loading...";
    quoteAuthor.textContent = "";

    try {

        let response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Quote not found");
        }

        let data = await response.json();

        if (!data.quote || !data.author) {
            throw new Error("Invalid quote");
        }

        quoteText.textContent = '"' + data.quote + '"';
        quoteAuthor.textContent = "- " + data.author;

    } catch (error) {

        let quotes = [
            "Small steps make a big difference.",
            "Never give up on your dreams.",
            "Success comes from daily hard work."
        ];

        let randomNumber = Math.floor(Math.random() * quotes.length);

        quoteText.textContent = '"' + quotes[randomNumber] + '"';
        quoteAuthor.textContent = "- Habitly";

    }

}


// Run Website
renderHabits();
loadQuote();
