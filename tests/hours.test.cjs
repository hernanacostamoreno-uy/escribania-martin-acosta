const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const script = fs.readFileSync(require('node:path').join(__dirname, '../dist/hours.js'), 'utf8');
const ctx = vm.createContext({document:{querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}},setInterval(){}});
vm.runInContext(script,ctx);
const cases = [
 ['2027-01-04 08:29','closed'],
 ['2027-01-04 08:30','open'],
 ['2027-01-04 13:30','closed'],
 ['2027-02-26 09:00','closed'],
 ['2027-03-01 12:00','pause'],
 ['2027-03-01 14:00','open'],
 ['2027-03-01 18:00','closed'],
 ['2027-03-05 12:00','closed'],
 ['2027-03-06 09:00','closed'],
 ['2027-03-05 09:00','open'],
 ['2027-03-05 11:59','open'],
 ['2027-03-07 10:00','closed']
];
for (const [date, expected] of cases) {
 test(date + ' → ' + expected, () => {
   assert.equal(ctx.uruguayNow(new Date(date.replace(' ', 'T') + ':00-03:00')), date);
   assert.equal(ctx.availability(date)[0],expected);
 });
}
