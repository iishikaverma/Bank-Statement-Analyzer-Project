const fs = require('fs');

const data = fs.readFileSync('bank_statements.csv', 'utf8');
console.log(data);