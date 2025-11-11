const studentData = JSON.parse(localStorage.getItem('studentData'));

  let num = 1;
  let newDataHTML = '';

  studentData.forEach(student => {
    const { name, matric, level, department, age } = student;
    const html = `
      <tr>
        <td>${num++}</td>
        <td>${student.name}</td>
        <td>${student.matric}</td>
        <td>${student.level}</td>
        <td>${student.department}</td>
        <td>${student.age}</td>
      </tr>
    `;

    newDataHTML += html;

    document.querySelector('.data').innerHTML = newDataHTML;
  });

  /*document.querySelector('.data').innerHTML = studentData.map(student => `
    <tr>
      <td>${student.name}</td>
      <td>${student.level}</td>
      <td>${student.department}</td>
      <td>${student.age}</td>
    </tr>
  `).join('');
  document.querySelector('.data').innerHTML = studentData.map(student => `
    <tr>
      <td>${student.name}</td>
      <td>${student.level}</td>
      <td>${student.department}</td>
      <td>${student.age}</td>
    </tr>
  `).join('');
  
  
  //this will create a new row for each student in the table by automatically iterating through the studentData array and inserting each student's information into the table. using the map function to transform each student object into a table row, and then joining all the rows into a single string to set the innerHTML of the .data element. now the table will display all the student information stored in localStorage when the page loads.*/