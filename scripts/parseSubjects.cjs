const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../../Subjects.txt');
const outputFile = path.join(__dirname, '../src/data/subjects.json');

const text = fs.readFileSync(inputFile, 'utf-8');
const lines = text.split(/\r?\n/);

const result = [];
let currentCategory = null;
let currentSubjects = [];

for (let line of lines) {
    line = line.trim();
    if (!line) {
        if (currentCategory && currentSubjects.length > 0) {
            result.push({
                category: currentCategory,
                subjects: currentSubjects
            });
        }
        currentCategory = null;
        currentSubjects = [];
        continue;
    }

    if (!currentCategory) {
        currentCategory = line;
    } else {
        currentSubjects.push(line);
    }
}

// Push the last one if EOF reached
if (currentCategory && currentSubjects.length > 0) {
    result.push({
        category: currentCategory,
        subjects: currentSubjects
    });
}

fs.writeFileSync(outputFile, JSON.stringify(result, null, 2));
console.log('Successfully parsed ' + result.length + ' categories into JSON.');
