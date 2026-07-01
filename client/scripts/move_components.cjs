const fs = require('fs');
const path = require('path');

const srcDir = path.join('c:', 'Users', 'dell', 'Desktop', 'RnD', 'client', 'src');
const componentsDir = path.join(srcDir, 'components');

const moves = [
  ['admin/AdminPortal.tsx', 'admin/AdminPortal/AdminPortal.tsx'],
  ['admin/AdminDashboard.tsx', 'admin/AdminDashboard/AdminDashboard.tsx'],
  ['admin/AdminTeachers.tsx', 'admin/AdminTeachers/AdminTeachers.tsx'],
  ['admin/AdminStudents.tsx', 'admin/AdminStudents/AdminStudents.tsx'],
  ['admin/AdminLeaves.tsx', 'admin/AdminLeaves/AdminLeaves.tsx'],
  ['admin/AdminFeedbacks.tsx', 'admin/AdminFeedbacks/AdminFeedbacks.tsx'],
  ['admin/AdminEvents.tsx', 'admin/AdminEvents/AdminEvents.tsx'],
  
  ['teacher/TeacherPortal.tsx', 'teacher/TeacherPortal/TeacherPortal.tsx'],
  ['teacher/TeacherStudents.tsx', 'teacher/TeacherStudents/TeacherStudents.tsx'],
  ['teacher/TeacherAttendance.tsx', 'teacher/TeacherAttendance/TeacherAttendance.tsx'],
  ['teacher/TeacherMarks.tsx', 'teacher/TeacherMarks/TeacherMarks.tsx'],
  ['teacher/TeacherLeaves.tsx', 'teacher/TeacherLeaves/TeacherLeaves.tsx'],
  ['teacher/TeacherNotices.tsx', 'teacher/TeacherNotices/TeacherNotices.tsx'],
  
  ['shared/Sidebars.tsx', 'shared/Sidebars/Sidebars.tsx'],
  ['shared/Toast.tsx', 'shared/Toast/Toast.tsx'],
  ['shared/LoginPage.tsx', 'shared/LoginPage/LoginPage.tsx']
];

for (const [oldRel, newRel] of moves) {
  const oldPath = path.join(componentsDir, ...oldRel.split('/'));
  const newPath = path.join(componentsDir, ...newRel.split('/'));
  
  if (fs.existsSync(oldPath)) {
    // ensure dir exists
    const dir = path.dirname(newPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    fs.renameSync(oldPath, newPath);
    let content = fs.readFileSync(newPath, 'utf8');
    
    const componentName = path.basename(newRel, '.tsx');
    if (!content.includes(`import './${componentName}.css'`)) {
       content = content.replace(/(import React.*?;\n)/, `$1import './${componentName}.css';\n`);
       if (!content.includes(`import './${componentName}.css'`)) {
           // fallback if no import React
           content = `import './${componentName}.css';\n` + content;
       }
    }
    
    content = content.replace(/'\.\.\/\.\.\/types'/g, "'../../../types'");
    content = content.replace(/'\.\.\/\.\.\/constants'/g, "'../../../constants'");
    
    content = content.replace(/'\.\.\/shared\/Sidebars'/g, "'../../shared/Sidebars/Sidebars'");
    
    if (componentName === 'AdminPortal') {
      content = content.replace(/from '\.\/Admin([^']+)'/g, "from '../Admin$1/Admin$1'");
    }
    if (componentName === 'TeacherPortal') {
      content = content.replace(/from '\.\/Teacher([^']+)'/g, "from '../Teacher$1/Teacher$1'");
    }
    
    fs.writeFileSync(newPath, content);
    console.log(`Moved and updated ${oldRel} to ${newRel}`);
  }
}

const appPath = path.join(srcDir, 'App.tsx');
if (fs.existsSync(appPath)) {
  let appContent = fs.readFileSync(appPath, 'utf8');
  appContent = appContent.replace(/from '\.\/components\/shared\/LoginPage'/g, "from './components/shared/LoginPage/LoginPage'");
  appContent = appContent.replace(/from '\.\/components\/admin\/AdminPortal'/g, "from './components/admin/AdminPortal/AdminPortal'");
  appContent = appContent.replace(/from '\.\/components\/teacher\/TeacherPortal'/g, "from './components/teacher/TeacherPortal/TeacherPortal'");
  fs.writeFileSync(appPath, appContent);
  console.log('Updated App.tsx imports');
}
