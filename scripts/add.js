 // Load existing data from localStorage, or start with an empty array
  let studentData = JSON.parse(localStorage.getItem('studentData')) || [];

  // prevent the form from submitting if someone changes the button to type="submit"
  document.querySelector('.form').addEventListener('submit', (e) => e.preventDefault());

  function display(){
    const inputElement = document.querySelector('#name');
    const studentName = inputElement.value.trim();
    if (studentName === '') {
      alert('Please enter a name.');
      return;
    }
    const matricElement = document.querySelector('#matric');
    const studentMatric = matricElement.value.trim();
    if (studentMatric === '') {
      alert('Please enter a matric number.');
      return;
    }

    const levelElement = document.querySelector('#level');
    const studentLevel = levelElement.value.trim();
    if (studentLevel === '') {
      alert('Please enter a level.');
      return;
    }

    const departmentElement = document.querySelector('#department');
    const studentDepartment = departmentElement.value.trim();
    if (studentDepartment === '') {
      alert('Please enter a department.');
      return;
    }

    const ageElement = document.querySelector('#age');
    const studentAge = ageElement.value;
    if (studentAge === '' || isNaN(studentAge) || studentAge < 15 || studentAge > 22) {
      alert('Please enter a valid age.');
      return;
    }
    
    studentData.push({
      name: studentName,
      matric: studentMatric,
      level: studentLevel,
      department: studentDepartment,
      age: studentAge
    });

    // persist updated array
    localStorage.setItem('studentData', JSON.stringify(studentData));

    // show success message
    const msgEl = document.querySelector('.message');
    msgEl.textContent = `${studentName} added successfully!`;
    msgEl.classList.add('messages');
    setTimeout(() => {
      msgEl.classList.add('fade-out');
      // optional: clear message after fade
      setTimeout(() => { msgEl.textContent = ''; msgEl.classList.remove('fade-out','messages'); }, 500);
    }, 3000);

    // clear inputs
    inputElement.value = '';
    matricElement.value = '';
    levelElement.value = '';
    departmentElement.value = '';
    ageElement.value = '';
  };

  // call display() when the button is clicked
  document.querySelector('.btn').addEventListener('click', display);