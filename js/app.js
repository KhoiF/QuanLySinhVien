const STORAGE_KEY = "ct01_students_v1";

function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return arr.map(s => new window.Student(s.id, s.fullName, s.dob, s.className, s.gpa));
  } catch {
    return [];
  }
}

function saveStudents(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

let students = loadStudents();
let editingId = null;

const form = document.getElementById("studentForm");
const elId = document.getElementById("id");
const elFullName = document.getElementById("fullName");
const elDob = document.getElementById("dob");
const elClassName = document.getElementById("className");
const elGpa = document.getElementById("gpa");
const elSearch = document.getElementById("search");
const tbody = document.getElementById("tbody");
const btnSubmit = document.getElementById("btnSubmit");
const btnReset = document.getElementById("btnReset");
const btnClearAll = document.getElementById("btnClearAll");
const modePill = document.getElementById("modePill");

function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function validateInput({ id, fullName, dob, className, gpa }) {
  if (!id || !fullName || !dob || !className) return "Vui lòng nhập đủ thông tin.";
  const g = Number(gpa);
  if (Number.isNaN(g)) return "GPA không hợp lệ.";
  if (g < 0 || g > 4) return "GPA phải nằm trong [0, 4].";
  return null;
}

function setMode(mode) {
  if (mode === "ADD") {
    editingId = null;
    btnSubmit.textContent = "Thêm sinh viên";
    modePill.textContent = "Mode: ADD";
    elId.disabled = false;
  } else {
    btnSubmit.textContent = "Cập nhật";
    modePill.textContent = "Mode: EDIT";
    elId.disabled = true;
  }
}

function resetForm() {
  form.reset();
  elId.value = "";
  elFullName.value = "";
  elDob.value = "";
  elClassName.value = "";
  elGpa.value = "";
  setMode("ADD");
}

function render() {
  const q = elSearch.value.trim().toLowerCase();

  const filtered = students.filter(s => {
    if (!q) return true;
    return (
      s.id.toLowerCase().includes(q) ||
      s.fullName.toLowerCase().includes(q) ||
      s.className.toLowerCase().includes(q)
    );
  });

  tbody.innerHTML = filtered.map(s => `
    <tr>
      <td><strong>${s.id}</strong></td>
      <td>${s.fullName}</td>
      <td>${formatDate(s.dob)}</td>
      <td><span class="pill">${s.className}</span></td>
      <td>${s.gpa.toFixed(2)}</td>
      <td class="right">
        <button class="gray" data-action="edit" data-id="${s.id}">Sửa</button>
        <button class="danger" data-action="delete" data-id="${s.id}">Xóa</button>
      </td>
    </tr>
  `).join("");

}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const data = {
    id: elId.value,
    fullName: elFullName.value,
    dob: elDob.value,
    className: elClassName.value,
    gpa: elGpa.value
  };

  const err = validateInput(data);
  if (err) return alert(err);

  if (!editingId) {
    const exists = students.some(s => s.id.toLowerCase() === data.id.trim().toLowerCase());
    if (exists) return alert("Mã SV đã tồn tại. Hãy nhập mã khác.");

    students.push(new window.Student(data.id, data.fullName, data.dob, data.className, data.gpa));
    saveStudents(students);
    resetForm();
    render();
    return;
  }

  const idx = students.findIndex(s => s.id === editingId);
  if (idx === -1) return alert("Không tìm thấy sinh viên để cập nhật.");

  students[idx].updateInfo({
    fullName: data.fullName,
    dob: data.dob,
    className: data.className,
    gpa: data.gpa
  });

  saveStudents(students);
  resetForm();
  render();
});

btnClearAll.addEventListener("click", () => {
  if (!confirm("Xóa toàn bộ danh sách sinh viên?")) return;
  students = [];
  saveStudents(students);
  resetForm();
  render();
});

elSearch.addEventListener("input", render);

tbody.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === "delete") {
    if (!confirm(`Xóa sinh viên ${id}?`)) return;
    students = students.filter(s => s.id !== id);
    saveStudents(students);
    if (editingId === id) resetForm();
    render();
    return;
  }

  if (action === "edit") {
    const s = students.find(x => x.id === id);
    if (!s) return;

    editingId = s.id;
    elId.value = s.id;
    elFullName.value = s.fullName;
    elDob.value = s.dob;
    elClassName.value = s.className;
    elGpa.value = s.gpa;

    setMode("EDIT");
  }
});

setMode("ADD");
render();
