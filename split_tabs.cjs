const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, 'src/pages/AcademyDashboard.jsx');
const destDir = path.join(__dirname, 'src/components/academy');

const content = fs.readFileSync(srcPath, 'utf8');

const tabs = [
  { id: 'dashboard', name: 'DashboardOverviewTab' },
  { id: 'profile', name: 'AcademyProfileTab' },
  { id: 'leads', name: 'LeadsTab' },
  { id: 'students', name: 'StudentsTab' },
  { id: 'reports', name: 'ReportsTab' },
  { id: 'notifications', name: 'NotificationsTab' },
  { id: 'settings', name: 'SettingsTab' }
];

tabs.forEach(tab => {
  const startStr = `<div id="tab-${tab.id}" className={\`tab-content \${activeTab === '${tab.id}' ? 'active' : ''}\`}>`;
  let startIndex = content.indexOf(startStr);
  
  if (startIndex === -1) {
    const altStart = `id="tab-${tab.id}"`;
    const altIndex = content.indexOf(altStart);
    if (altIndex !== -1) {
        startIndex = content.lastIndexOf('<div', altIndex);
    }
  }
  
  if (startIndex !== -1) {
    let openDivs = 0;
    let endIndex = startIndex;
    while (endIndex < content.length) {
      if (content.substr(endIndex, 4) === '<div') {
        openDivs++;
        endIndex += 4;
      } else if (content.substr(endIndex, 5) === '</div') {
        openDivs--;
        if (openDivs === 0) {
          endIndex += 6;
          break;
        }
        endIndex += 5;
      } else {
        endIndex++;
      }
    }
    
    let tabContent = content.substring(startIndex, endIndex);
    
    // Create component file
    let componentCode = `import React from 'react';\n\nexport default function ${tab.name}({ setActiveTab }) {\n  return (\n    ${tabContent.replace(/className={\`tab-content \${activeTab === '.*?' \? 'active' : ''}\`}/, 'className="tab-content active"').replace(new RegExp(`id="tab-${tab.id}"`), '')}\n  );\n}\n`;
    
    fs.writeFileSync(path.join(destDir, `${tab.name}.jsx`), componentCode);
    console.log(`Created ${tab.name}.jsx`);
  } else {
    console.log(`Could not find tab ${tab.id}`);
  }
});
