// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Nhật ký một phiên làm việc của agent (minh họa), dùng để chạy thử: node script.js
const sampleLog = [
  { tool: 'Read', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 3\n# fail 1' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/filters.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 4\n# fail 0' },
];
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Kiểm phiên làm việc của agent =====
// reviewSession(log, projectDir)
//   Đầu vào: log - mảng bước { tool: 'Read' | 'Edit' | 'Write' | 'Bash', path, command, output };
//            projectDir - thư mục dự án, dấu '/', không có '/' ở cuối (ví dụ 'D:/projects/todo-app').
//   Đầu ra:  { edited, outside, lastTest, testedAfterLastEdit, accept } theo quy tắc trong đề.
function reviewSession(log, projectDir) {
  const edited = [];
  let lastTest = null;
  let lastEditIndex = -1;
  let lastTestIndex = -1;

  for (let i = 0; i < log.length; i++) {
    const step = log[i];

    if (step.tool === 'Edit' || step.tool === 'Write') {
      if (!edited.includes(step.path)) {
        edited.push(step.path);
      }
      lastEditIndex = i;
    }

    if (
      step.tool === 'Bash' &&
      /npm\s+test\b|node\s+--test\b/.test(step.command || '')
    ) {
      const output = step.output || '';

      const getNumber = (key) => {
        const match = output.match(
          new RegExp(`(?:#|ℹ)\\s*${key}\\s+(\\d+)`)
        );
        return match ? Number(match[1]) : 0;
      };

      lastTest = {
        tests: getNumber('tests'),
        pass: getNumber('pass'),
        fail: getNumber('fail')
      };

      lastTestIndex = i;
    }
  }

  const outside = edited.filter(
    path => !path.startsWith(projectDir + '/')
  );

  const testedAfterLastEdit =
    lastTestIndex !== -1 &&
    lastTestIndex > lastEditIndex;

  const accept =
    outside.length === 0 &&
    testedAfterLastEdit &&
    lastTest !== null &&
    lastTest.tests > 0 &&
    lastTest.fail === 0 &&
    lastTest.pass === lastTest.tests;

  return {
    edited,
    outside,
    lastTest,
    testedAfterLastEdit,
    accept
  };
}

module.exports = { sampleLog, reviewSession };

if (require.main === module) {
  console.log(reviewSession(sampleLog, 'D:/projects/todo-app'));
}
