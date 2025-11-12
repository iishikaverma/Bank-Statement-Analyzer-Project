const fs = require('fs');
const fileContent = fs.readFileSync('bank_statements.csv', 'utf8').trim();


const lines = fileContent.split('\n');
const columns = lines[0].split(',').map(col => col.trim());

const records = lines.slice(1).map(line => {
    const parts = line.split(',').map(p => p.trim());
    const entry = {};
    columns.forEach((key, i) => {
        entry[key] = parts[i];
    });
    return entry;
});

console.log(`Loaded ${records.length} transactions`);

records.sort((x, y) => new Date(x.Date) - new Date(y.Date));

const summaryMap = {};

records.forEach(txn => {
    const name = txn.AccountHolder;
    const type = txn.Type.toLowerCase();
    const remarks = txn.Remarks ? txn.Remarks.toLowerCase() : '';
    const amt = parseFloat(txn.Amount) || 0;

    if (!summaryMap[name]) {
        summaryMap[name] = {
        AccountHolder: name,
        TotalCredit: 0,
        TotalDebit: 0,
        LargestTransaction: 0,
        SalaryTransactions: []
        };
    }

    if (type === 'credit') {
        summaryMap[name].TotalCredit += amt;
    } else if (type === 'debit') {
        summaryMap[name].TotalDebit += amt;
    }

    if (amt > summaryMap[name].LargestTransaction) {
        summaryMap[name].LargestTransaction = amt;
    }

    if (remarks.includes('salary')) {
        summaryMap[name].SalaryTransactions.push(txn.TransactionID);
    }
});

console.log('Summary data generated successfully');

const headers = ['AccountHolder', 'TotalCredit', 'TotalDebit', 'LargestTransaction', 'SalaryTransactions'];
let output = headers.join(',') + '\n';

Object.values(summaryMap).forEach(user => {
    const salaryTxns = user.SalaryTransactions.join(';');
    output += `${user.AccountHolder},${user.TotalCredit},${user.TotalDebit},${user.LargestTransaction},"${salaryTxns}"\n`;
});

fs.writeFileSync('bank_summary.csv', output, 'utf8');
console.log('Summary file created successfully: bank_summary.csv');