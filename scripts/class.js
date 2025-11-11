/*let numberofdays = input('enter the number of days');
let result;
result = 60*60*24*numberofdays;
console.log(result);*/



function secondsInDays(numberofdays){
return 60*60*24*numberofdays;
}

console.log(`4 days has ${secondsInDays(4)} seconds`);

function daysInMonth(month){
return 7*4*month;
}

console.log(`4 months has ${daysInMonth(4)} days`);