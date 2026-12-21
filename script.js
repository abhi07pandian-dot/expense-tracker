
/* ==================================
   SPENDWISE EXPENSE TRACKER
================================== */


// 1. GET SAVED TRANSACTIONS

let transactions = [];

try {
    transactions = JSON.parse(
        localStorage.getItem("transactions")
    ) || [];
} catch (error) {
    transactions = [];
}


// 2. GET HTML ELEMENTS

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionList =
    document.getElementById("transactionList");

const addButton =
    document.getElementById("addButton");

const monthFilter =
    document.getElementById("monthFilter");


// 3. CHART VARIABLES

let incomeExpenseChart;
let categoryChart;
let monthlyChart;


// 4. SAVE TRANSACTIONS

function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}


// 5. ADD TRANSACTION

addButton.addEventListener("click", function () {

    let title = prompt("Enter transaction name:");

    if (!title || !title.trim()) {
        return;
    }

    let amount = Number(
        prompt("Enter amount in rupees:")
    );

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount!");
        return;
    }

    let type = prompt(
        "Enter type: income or expense"
    );

    if (!type) {
        return;
    }

    type = type.trim().toLowerCase();

    if (type !== "income" && type !== "expense") {
        alert("Enter either income or expense!");
        return;
    }

    let category = prompt(
        "Enter category: Food, Shopping, Travel, Education, Bills, Salary or Other"
    );

    if (!category || !category.trim()) {
        category = "Other";
    }

    let date = prompt(
        "Enter date (YYYY-MM-DD):",
        new Date().toLocaleDateString("en-CA")
    );

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        alert("Enter the date in YYYY-MM-DD format!");
        return;
    }

    let parsedDate = new Date(date + "T00:00:00");

    if (
        isNaN(parsedDate.getTime()) ||
        parsedDate.toLocaleDateString("en-CA") !== date
    ) {
        alert("Please enter a valid date!");
        return;
    }

    let transaction = {

        id: Date.now(),

        title: title.trim(),

        amount: amount,

        type: type,

        category: category.trim(),

        date: date

    };

    transactions.push(transaction);

    saveTransactions();

    updateDashboard();

    alert("Transaction added successfully!");

});


// 6. MONTH FILTER

monthFilter.addEventListener("change", function () {

    updateDashboard();

});


// 7. GET FILTERED TRANSACTIONS

function getFilteredTransactions() {

    const selectedMonth = monthFilter.value;

    if (!selectedMonth) {
        return transactions;
    }

    return transactions.filter(function (t) {

        return t.date &&
            t.date.startsWith(selectedMonth);

    });

}


// 8. UPDATE DASHBOARD

function updateDashboard() {

    let filteredTransactions =
        getFilteredTransactions();

    let totalIncome = 0;

    let totalExpense = 0;


    // Calculate income and expenses

    filteredTransactions.forEach(function (t) {

        if (t.type === "income") {

            totalIncome += Number(t.amount);

        } else {

            totalExpense += Number(t.amount);

        }

    });


    // Update summary cards

    balanceElement.textContent =
        "₹" + (totalIncome - totalExpense).toFixed(2);

    incomeElement.textContent =
        "₹" + totalIncome.toFixed(2);

    expenseElement.textContent =
        "₹" + totalExpense.toFixed(2);


    // Display transactions

    transactionList.innerHTML = "";


    if (filteredTransactions.length === 0) {

        transactionList.innerHTML =
            '<p class="empty-message">' +
            'No transactions found for this period.' +
            '</p>';

    }


    // Latest transactions first

    let sortedTransactions =
        [...filteredTransactions].reverse();


    sortedTransactions.forEach(function (t) {

        let item = document.createElement("div");

        item.className = "transaction-item";

        let left = document.createElement("div");

        let title = document.createElement("h3");

        title.textContent = t.title;

        let details = document.createElement("p");

        details.textContent =
            (t.category || "Other") + " • " + (t.date || "");

        left.appendChild(title);

        left.appendChild(details);


        let right = document.createElement("div");

        right.className = "transaction-right";


        let amount = document.createElement("strong");

        amount.className = t.type;

        amount.textContent =
            (t.type === "income" ? "+" : "-") +
            "₹" + Number(t.amount).toFixed(2);


        let deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.dataset.id = t.id;


        right.appendChild(amount);

        right.appendChild(deleteButton);


        item.appendChild(left);

        item.appendChild(right);

        transactionList.appendChild(item);

    });


    // Update all graphs

    updateCharts();

}


// 9. DELETE TRANSACTION

transactionList.addEventListener("click", function (event) {

    if (event.target.classList.contains("delete-btn")) {

        let id = Number(event.target.dataset.id);

        if (!confirm("Do you want to delete this transaction?")) {
            return;
        }

        transactions = transactions.filter(function (t) {

            return t.id !== id;

        });

        saveTransactions();

        updateDashboard();

    }

});


// 10. UPDATE ALL CHARTS

function updateCharts() {

    if (typeof Chart === "undefined") {

        console.error(
            "Chart.js not loaded. Check your internet connection."
        );

        return;

    }


    let filteredTransactions =
        getFilteredTransactions();


    let totalIncome = 0;

    let totalExpense = 0;

    let categories = {};


    filteredTransactions.forEach(function (t) {

        if (t.type === "income") {

            totalIncome += Number(t.amount);

        } else {

            totalExpense += Number(t.amount);

            let category = t.category || "Other";

            categories[category] =
                (categories[category] || 0) +
                Number(t.amount);

        }

    });


    // CHART 1: INCOME VS EXPENSES

    if (incomeExpenseChart) {

        incomeExpenseChart.destroy();

    }


    incomeExpenseChart = new Chart(

        document.getElementById("incomeExpenseChart"),

        {

            type: "bar",

            data: {

                labels: ["Income", "Expenses"],

                datasets: [{

                    label: "Amount (₹)",

                    data: [
                        totalIncome,
                        totalExpense
                    ],

                    backgroundColor: [
                        "#19b887",
                        "#f16b78"
                    ],

                    borderRadius: 10,

                    barThickness: 55

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: false
                    }

                },

                scales: {

                    y: {
                        beginAtZero: true
                    }

                }

            }

        }

    );


    // CHART 2: EXPENSE BREAKDOWN

    if (categoryChart) {

        categoryChart.destroy();

    }


    let categoryLabels = Object.keys(categories);

    let categoryValues = Object.values(categories);


    categoryChart = new Chart(

        document.getElementById("categoryChart"),

        {

            type: "doughnut",

            data: {

                labels: categoryLabels.length
                    ? categoryLabels
                    : ["No expenses yet"],

                datasets: [{

                    data: categoryValues.length
                        ? categoryValues
                        : [1],

                    backgroundColor: categoryLabels.length
                        ? [
                            "#7046d9",
                            "#19b887",
                            "#f16b78",
                            "#f5b544",
                            "#4c9de8",
                            "#a68af5",
                            "#ff9d76"
                        ]
                        : ["#e8e3f0"],

                    borderWidth: 3,

                    borderColor: "#ffffff"

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                cutout: "65%",

                plugins: {

                    legend: {

                        position: "bottom"

                    }

                }

            }

        }

    );


    // CHART 3: MONTHLY SPENDING TREND

    let monthlyExpenses = {};


    transactions.forEach(function (t) {

        if (t.type === "expense" && t.date) {

            let month = t.date.substring(0, 7);

            monthlyExpenses[month] =
                (monthlyExpenses[month] || 0) +
                Number(t.amount);

        }

    });


    let months = [];

    const selectedMonth = monthFilter.value;


    if (selectedMonth) {

        months = [selectedMonth];

    } else {

        let today = new Date();

        for (let i = 5; i >= 0; i--) {

            let d = new Date(

                today.getFullYear(),

                today.getMonth() - i,

                1

            );

            let key =

                d.getFullYear() + "-" +

                String(d.getMonth() + 1).padStart(2, "0");


            months.push(key);

        }

    }


    let monthLabels = months.map(function (month) {

        let parts = month.split("-");

        return new Date(

            Number(parts[0]),

            Number(parts[1]) - 1

        ).toLocaleString("en", {

            month: "short",

            year: "2-digit"

        });

    });


    let monthlyValues = months.map(function (month) {

        return monthlyExpenses[month] || 0;

    });


    if (monthlyChart) {

        monthlyChart.destroy();

    }


    monthlyChart = new Chart(

        document.getElementById("monthlyChart"),

        {

            type: "line",

            data: {

                labels: monthLabels,

                datasets: [{

                    label: "Monthly Expenses (₹)",

                    data: monthlyValues,

                    borderColor: "#7046d9",

                    backgroundColor:
                        "rgba(112, 70, 217, 0.12)",

                    fill: true,

                    tension: 0.4,

                    pointBackgroundColor: "#7046d9",

                    pointRadius: 5,

                    pointHoverRadius: 8

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: true
                    }

                },

                scales: {

                    y: {
                        beginAtZero: true
                    }

                }

            }

        }

    );

}


// 11. LOAD DASHBOARD WHEN WEBSITE OPENS

updateDashboard();
