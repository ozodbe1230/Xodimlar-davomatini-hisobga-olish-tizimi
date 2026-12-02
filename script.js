
// Ma'lumotlarni saqlash
let employees = JSON.parse(localStorage.getItem("employees")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];

// Bugungi sana
function getToday() {
    const d = new Date();
    return d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0");
}

document.getElementById("today").textContent =
    new Date().toLocaleDateString("uz-UZ");

document.getElementById("attendanceDate").value = getToday();

document.getElementById("attendanceMonth").value =
    getToday().slice(0, 7);

document.getElementById("reportMonth").value =
    getToday().slice(0, 7);

// Ma'lumotlarni saqlash
function saveData() {
    localStorage.setItem("employees", JSON.stringify(employees));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

// Sahifalarni almashtirish
function showPage(page) {
    document.querySelectorAll(".page").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    renderAll();
}

// Xodim qo'shish
document.getElementById("employeeForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("empId").value.trim();
    const name = document.getElementById("empName").value.trim();
    const position = document.getElementById("empPosition").value.trim();
    const department = document.getElementById("empDepartment").value.trim();

    if (employees.some(emp => emp.id === id)) {
        alert("Bu ID raqamli xodim mavjud!");
        return;
    }

    employees.push({
        id,
        name,
        position,
        department
    });

    saveData();
    this.reset();

    renderAll();

    alert("Xodim muvaffaqiyatli qo'shildi!");
});

// Xodimlarni ko'rsatish
function renderEmployees() {
    const table = document.getElementById("employeeTable");

    table.innerHTML = "";

    employees.forEach(emp => {
        table.innerHTML += `
            <tr>
                <td>${emp.id}</td>
                <td>${emp.name}</td>
                <td>${emp.position}</td>
                <td>${emp.department}</td>
                <td>
                    <button class="danger"
                    onclick="deleteEmployee('${emp.id}')">
                    O'chirish
                    </button>
                </td>
            </tr>
        `;
    });

    const select = document.getElementById("attendanceEmployee");

    select.innerHTML = '<option value="">Xodimni tanlang</option>';

    employees.forEach(emp => {
        select.innerHTML += `
            <option value="${emp.id}">
                ${emp.name}
            </option>
        `;
    });
}

// Xodimni o'chirish
function deleteEmployee(id) {
    if (!confirm("Xodimni o'chirmoqchimisiz?")) return;

    employees = employees.filter(emp => emp.id !== id);

    attendance = attendance.filter(a => a.employeeId !== id);

    saveData();
    renderAll();
}

// Davomat yozuvini topish yoki yaratish
function getRecord(id, date) {
    return attendance.find(a =>
        a.employeeId === id && a.date === date
    );
}

function getOrCreateRecord(id, date) {
    let record = getRecord(id, date);

    if (!record) {
        record = {
            employeeId: id,
            date: date,
            checkIn: "",
            checkOut: "",
            status: "Kelgan"
        };

        attendance.push(record);
    }

    return record;
}

// Ishga kelish
function checkIn() {
    const id = document.getElementById("attendanceEmployee").value;
    const date = document.getElementById("attendanceDate").value;

    if (!id || !date) {
        alert("Xodim va sanani tanlang!");
        return;
    }

    let record = getRecord(id, date);

    if (record && record.checkIn) {
        alert("Kelish vaqti oldin qayd etilgan!");
        return;
    }

    record = getOrCreateRecord(id, date);

    record.checkIn = new Date().toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    });

    record.status = "Kelgan";

    saveData();
    renderAll();

    alert("Ishga kelish vaqti qayd etildi!");
}

// Ishdan ketish
function checkOut() {
    const id = document.getElementById("attendanceEmployee").value;
    const date = document.getElementById("attendanceDate").value;

    if (!id || !date) {
        alert("Xodim va sanani tanlang!");
        return;
    }

    const record = getRecord(id, date);

    if (!record || !record.checkIn) {
        alert("Avval ishga kelish vaqtini qayd eting!");
        return;
    }

    if (record.checkOut) {
        alert("Ketish vaqti oldin qayd etilgan!");
        return;
    }

    record.checkOut = new Date().toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    });

    saveData();
    renderAll();

    alert("Ishdan ketish vaqti qayd etildi!");
}

// Kelmagan deb belgilash
function markAbsent() {
    const id = document.getElementById("attendanceEmployee").value;
    const date = document.getElementById("attendanceDate").value;

    if (!id || !date) {
        alert("Xodim va sanani tanlang!");
        return;
    }

    const record = getRecord(id, date);

    if (record && record.checkIn) {
        alert("Kelgan xodimni kelmagan deb belgilab bo'lmaydi!");
        return;
    }

    const newRecord = getOrCreateRecord(id, date);

    newRecord.checkIn = "";
    newRecord.checkOut = "";
    newRecord.status = "Kelmagan";

    saveData();
    renderAll();

    alert("Xodim kelmagan deb belgilandi!");
}

// Vaqtni daqiqaga aylantirish
function toMinutes(time) {
    if (!time) return 0;

    const parts = time.split(":");

    return Number(parts[0]) * 60 + Number(parts[1]);
}

// Kechikishni hisoblash
function calculateLate(record) {
    if (!record.checkIn) return 0;

    const actual = toMinutes(record.checkIn);
    const start = 9 * 60;

    return Math.max(0, actual - start);
}

// Ishlangan soatni hisoblash
function calculateHours(record) {
    if (!record.checkIn || !record.checkOut) return 0;

    let worked = toMinutes(record.checkOut) -
                 toMinutes(record.checkIn) - 60;

    return Math.max(0, worked / 60);
}

// Davomat jadvalini ko'rsatish
function renderAttendance() {
    const table = document.getElementById("attendanceTable");
    const month = document.getElementById("attendanceMonth").value;

    table.innerHTML = "";

    attendance
        .filter(a => a.date.startsWith(month))
        .sort((a, b) => a.date.localeCompare(b.date))
        .forEach(a => {
            const emp = employees.find(e => e.id === a.employeeId);

            if (!emp) return;

            table.innerHTML += `
                <tr>
                    <td>${a.date}</td>
                    <td>${emp.name}</td>
                    <td>${a.checkIn || "-"}</td>
                    <td>${a.checkOut || "-"}</td>
                    <td>${calculateLate(a)} daqiqa</td>
                    <td>${calculateHours(a).toFixed(2)} soat</td>
                    <td>${a.status}</td>
                </tr>
            `;
        });
}

// Bosh sahifa statistikasi
function renderDashboard() {
    const today = getToday();

    const todayRecords = attendance.filter(a => a.date === today);

    const present = todayRecords.filter(a =>
        a.checkIn && a.status !== "Kelmagan"
    );

    const late = present.filter(a => calculateLate(a) > 0);

    const absent = todayRecords.filter(a =>
        a.status === "Kelmagan"
    );

    document.getElementById("totalEmployees").textContent =
        employees.length;

    document.getElementById("presentCount").textContent =
        present.length;

    document.getElementById("lateCount").textContent =
        late.length;

    document.getElementById("absentCount").textContent =
        absent.length;

    const table = document.getElementById("dashboardTable");

    table.innerHTML = "";

    todayRecords.forEach(a => {
        const emp = employees.find(e => e.id === a.employeeId);

        if (!emp) return;

        table.innerHTML += `
            <tr>
                <td>${emp.name}</td>
                <td>${a.checkIn || "-"}</td>
                <td>${a.checkOut || "-"}</td>
                <td>${calculateLate(a)} daqiqa</td>
                <td>${a.status}</td>
            </tr>
        `;
    });
}

// Oylik hisobot
function generateReport() {
    const month = document.getElementById("reportMonth").value;

    if (!month) {
        alert("Hisobot oyini tanlang!");
        return;
    }

    const [year, monthNumber] = month.split("-").map(Number);

    const daysInMonth = new Date(year, monthNumber, 0).getDate();

    let workingDays = 0;

    for (let day = 1; day <= daysInMonth; day++) {
        const weekday = new Date(year, monthNumber - 1, day).getDay();

        if (weekday !== 0 && weekday !== 6) {
            workingDays++;
        }
    }

    const table = document.getElementById("reportTable");

    table.innerHTML = "";

    employees.forEach((emp, index) => {
        const records = attendance.filter(a =>
            a.employeeId === emp.id &&
            a.date.startsWith(month)
        );

        const presentRecords = records.filter(a =>
            a.checkIn && a.status !== "Kelmagan"
        );

        const absentRecords = records.filter(a =>
            a.status === "Kelmagan"
        );

        const lateRecords = presentRecords.filter(a =>
            calculateLate(a) > 0
        );

        const lateMinutes = lateRecords.reduce((sum, a) =>
            sum + calculateLate(a), 0
        );

        const workedHours = presentRecords.reduce((sum, a) =>
            sum + calculateHours(a), 0
        );

        table.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${emp.name}</td>
                <td>${workingDays}</td>
                <td>${presentRecords.length}</td>
                <td>${lateRecords.length}</td>
                <td>${lateMinutes}</td>
                <td>${absentRecords.length}</td>
                <td>${workedHours.toFixed(2)}</td>
            </tr>
        `;
    });
}

// Excel uchun CSV fayl yaratish
function exportExcel() {
    generateReport();

    const month = document.getElementById("reportMonth").value;

    const table = document.getElementById("reportTable");

    if (!table.innerHTML.trim()) {
        alert("Hisobotda ma'lumot yo'q!");
        return;
    }

    const headers = [
        "№", "Xodim", "Ish kunlari", "Kelgan kunlar",
        "Kechikishlar", "Kechikish daqiqalari",
        "Kelmagan", "Ishlangan soat"
    ];

    const rows = [headers];

    employees.forEach((emp, index) => {
        const [year, monthNumber] = month.split("-").map(Number);

        const days = new Date(year, monthNumber, 0).getDate();

        let workingDays = 0;

        for (let day = 1; day <= days; day++) {
            const weekday = new Date(year, monthNumber - 1, day).getDay();

            if (weekday !== 0 && weekday !== 6) {
                workingDays++;
            }
        }

        const records = attendance.filter(a =>
            a.employeeId === emp.id && a.date.startsWith(month)
        );

        const present = records.filter(a =>
            a.checkIn && a.status !== "Kelmagan"
        );

        const absent = records.filter(a =>
            a.status === "Kelmagan"
        );

        const late = present.filter(a => calculateLate(a) > 0);

        const minutes = late.reduce((sum, a) =>
            sum + calculateLate(a), 0
        );

        const hours = present.reduce((sum, a) =>
            sum + calculateHours(a), 0
        );

        rows.push([
            index + 1,
            emp.name,
            workingDays,
            present.length,
            late.length,
            minutes,
            absent.length,
            hours.toFixed(2)
        ]);
    });

    const csv = "\uFEFF" + rows.map(row =>
        row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(";")
    ).join("\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "davomat-hisoboti-" + month + ".csv";

    link.click();

    URL.revokeObjectURL(url);
}

// Barcha qismlarni yangilash
function renderAll() {
    renderEmployees();
    renderAttendance();
    renderDashboard();
    generateReport();
}

// Oy o'zgarganda jadvalni yangilash
document.getElementById("attendanceMonth").addEventListener(
    "change", renderAttendance
);

document.getElementById("reportMonth").addEventListener(
    "change", generateReport
);

// Dasturni ishga tushirish
renderAll();
