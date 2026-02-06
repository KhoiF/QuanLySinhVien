class Student {
  constructor(id, fullName, dob, className, gpa) {
    this.id = id.trim();
    this.fullName = fullName.trim();
    this.dob = dob;           
    this.className = className.trim();
    this.gpa = Number(gpa);
  }

  updateInfo({ fullName, dob, className, gpa }) {
    if (fullName !== undefined) this.fullName = String(fullName).trim();
    if (dob !== undefined) this.dob = dob;
    if (className !== undefined) this.className = String(className).trim();
    if (gpa !== undefined) this.gpa = Number(gpa);
  }
}

window.Student = Student;
