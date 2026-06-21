import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
const DEFAULT_TEMPLATE_HTML = `
<div class="result-card">
  {{#if showWatermark}}
  <div class="watermark">{{watermarkText}}</div>
  {{/if}}

  <div class="header" style="text-align: {{headerAlignment}}; border-bottom: 3px {{borderStyle}} {{primaryColor}};">
    {{#if showLogo}}
      {{#if schoolLogo}}
      <img src="{{schoolLogo}}" class="logo" alt="School Logo" />
      {{/if}}
    {{/if}}
    <h1 class="school-name" style="color: {{primaryColor}};">{{schoolName}}</h1>
    {{#if schoolAddress}}
    <p class="school-address">{{schoolAddress}}</p>
    {{/if}}
    <h2 class="exam-title" style="color: {{secondaryColor}};">{{examName}}</h2>
    {{#if academicYear}}
    <p class="academic-year">Academic Year: {{academicYear}}</p>
    {{/if}}
  </div>

  <div class="student-info">
    <div class="info-row">
      <div class="info-item"><strong>Student Name:</strong> {{studentName}}</div>
      <div class="info-item"><strong>Roll Number:</strong> {{rollNumber}}</div>
    </div>
    <div class="info-row">
      <div class="info-item"><strong>Class:</strong> {{className}} {{#if divisionName}}({{divisionName}}){{/if}}</div>
      <div class="info-item"><strong>Result:</strong> 
        <span class="result-badge result-{{resultStatus}}">{{resultStatus}}</span>
      </div>
    </div>
  </div>

  <table class="marks-table">
    <thead>
      <tr style="background-color: {{primaryColor}}; color: white;">
        <th>S.No.</th>
        <th>Subject</th>
        <th>Max Marks</th>
        <th>Marks Obtained</th>
        <th>Pass Marks</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      {{#each subjects}}
      <tr>
        <td style="text-align: center;">{{@index}}</td>
        <td>{{this.subjectName}}</td>
        <td style="text-align: center;">{{this.maxMarks}}</td>
        <td style="text-align: center; font-weight: bold;">{{this.obtainedMarks}}</td>
        <td style="text-align: center;">{{this.passMarks}}</td>
        <td style="text-align: center;">
          {{#if this.isPassed}}
            <span style="color: #22c55e;">✓ Pass</span>
          {{else}}
            <span style="color: #ef4444;">✗ Fail</span>
          {{/if}}
        </td>
      </tr>
      {{/each}}
    </tbody>
    <tfoot>
      <tr style="background-color: #f8fafc; font-weight: bold;">
        <td colspan="2">Total</td>
        <td style="text-align: center;">{{maxTotal}}</td>
        <td style="text-align: center;">{{totalObtained}}</td>
        <td colspan="2"></td>
      </tr>
    </tfoot>
  </table>

  <div class="summary-section">
    <div class="summary-grid">
      <div class="summary-item">
        <span class="label">Percentage</span>
        <span class="value" style="color: {{primaryColor}};">{{percentage}}%</span>
      </div>
      <div class="summary-item">
        <span class="label">Grade</span>
        <span class="value" style="color: {{primaryColor}};">{{grade}}</span>
      </div>
      {{#if gradeRemarks}}
      <div class="summary-item">
        <span class="label">Remarks</span>
        <span class="value">{{gradeRemarks}}</span>
      </div>
      {{/if}}
    </div>
  </div>

  <div class="signature-section">
    {{#each signatureLabels}}
    <div class="signature-block">
      <div class="signature-line"></div>
      <p>{{this}}</p>
    </div>
    {{/each}}
  </div>

  <div class="footer" style="border-top: 2px {{borderStyle}} {{primaryColor}};">
    <p>This is a computer-generated result card. Generated on {{generatedAt}}</p>
  </div>
</div>
`;
const DEFAULT_TEMPLATE_CSS = `
.result-card {
  max-width: 210mm;
  margin: 0 auto;
  padding: 15mm;
  position: relative;
  font-size: 11pt;
  line-height: 1.5;
}

.watermark {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-45deg);
  font-size: 72pt;
  color: rgba(0, 0, 0, 0.04);
  font-weight: bold;
  pointer-events: none;
  z-index: 0;
  white-space: nowrap;
}

.header {
  text-align: center;
  padding-bottom: 12px;
  margin-bottom: 20px;
}

.logo {
  max-height: 60px;
  margin-bottom: 8px;
}

.school-name {
  font-size: 22pt;
  margin: 4px 0;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.school-address {
  font-size: 10pt;
  color: #555;
  margin: 2px 0;
}

.exam-title {
  font-size: 16pt;
  margin: 8px 0 4px;
}

.academic-year {
  font-size: 10pt;
  color: #666;
}

.student-info {
  margin: 16px 0;
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin: 4px 0;
}

.info-item {
  font-size: 11pt;
}

.result-badge {
  padding: 2px 12px;
  border-radius: 4px;
  font-weight: bold;
  font-size: 10pt;
  text-transform: uppercase;
}

.result-PASS {
  background: #dcfce7;
  color: #15803d;
}

.result-FAIL {
  background: #fee2e2;
  color: #b91c1c;
}

.marks-table {
  width: 100%;
  border-collapse: collapse;
  margin: 16px 0;
  font-size: 10pt;
}

.marks-table th,
.marks-table td {
  border: 1px solid #cbd5e1;
  padding: 8px 10px;
}

.marks-table th {
  font-weight: 600;
  text-transform: uppercase;
  font-size: 9pt;
  letter-spacing: 0.5px;
}

.marks-table tbody tr:nth-child(even) {
  background: #f8fafc;
}

.summary-section {
  margin: 20px 0;
}

.summary-grid {
  display: flex;
  gap: 24px;
  justify-content: center;
}

.summary-item {
  text-align: center;
  padding: 12px 24px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.summary-item .label {
  display: block;
  font-size: 9pt;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.summary-item .value {
  display: block;
  font-size: 18pt;
  font-weight: bold;
}

.signature-section {
  display: flex;
  justify-content: space-between;
  margin: 40px 20px 20px;
}

.signature-block {
  text-align: center;
  min-width: 140px;
}

.signature-line {
  border-bottom: 1px solid #333;
  margin-bottom: 6px;
  height: 30px;
}

.signature-block p {
  font-size: 9pt;
  color: #555;
}

.footer {
  margin-top: 20px;
  padding-top: 8px;
  text-align: center;
  font-size: 8pt;
  color: #94a3b8;
}
`;
const DEFAULT_TEMPLATE_CONFIG = {
    primaryColor: "#1a365d",
    secondaryColor: "#2b6cb0",
    borderStyle: "solid",
    showLogo: true,
    showWatermark: true,
    watermarkText: "OFFICIAL",
    headerAlignment: "center",
    tableStyle: "bordered",
    fontScale: 1,
    showRemarks: true,
    showRank: false,
    signatureLabels: ["Class Teacher", "Examination Head", "Principal"],
    pageSize: "A4",
};
async function main() {
    console.log("🌱 Seeding database...\n");
    // Create a demo school
    const school = await prisma.school.upsert({
        where: { code: "demo-school" },
        update: {},
        create: {
            name: "Demo International School",
            code: "demo-school",
            address: "123 Education Road, Knowledge City",
        },
    });
    console.log(`📚 School: ${school.name} (${school.code})`);
    // Create admin user
    const passwordHash = await bcrypt.hash("admin123", 12);
    const admin = await prisma.user.upsert({
        where: { email: "admin@demo-school.com" },
        update: {},
        create: {
            schoolId: school.id,
            name: "School Admin",
            email: "admin@demo-school.com",
            passwordHash,
            role: "SCHOOL_ADMIN",
        },
    });
    console.log(`👤 Admin: ${admin.email} (password: admin123)`);
    // Create teacher
    const teacherHash = await bcrypt.hash("teacher123", 12);
    const teacher = await prisma.user.upsert({
        where: { email: "teacher@demo-school.com" },
        update: {},
        create: {
            schoolId: school.id,
            name: "John Teacher",
            email: "teacher@demo-school.com",
            passwordHash: teacherHash,
            role: "TEACHER",
        },
    });
    console.log(`👤 Teacher: ${teacher.email} (password: teacher123)`);
    // Create grade rules
    const gradeRules = [
        { gradeName: "A+", minMarks: 90, maxMarks: 100, remarks: "Outstanding" },
        { gradeName: "A", minMarks: 80, maxMarks: 89.99, remarks: "Excellent" },
        { gradeName: "B+", minMarks: 70, maxMarks: 79.99, remarks: "Very Good" },
        { gradeName: "B", minMarks: 60, maxMarks: 69.99, remarks: "Good" },
        { gradeName: "C+", minMarks: 50, maxMarks: 59.99, remarks: "Above Average" },
        { gradeName: "C", minMarks: 40, maxMarks: 49.99, remarks: "Average" },
        { gradeName: "D", minMarks: 33, maxMarks: 39.99, remarks: "Below Average" },
        { gradeName: "F", minMarks: 0, maxMarks: 32.99, remarks: "Fail" },
    ];
    for (const rule of gradeRules) {
        await prisma.gradeRule.upsert({
            where: {
                id: `grade-${rule.gradeName.toLowerCase().replace("+", "plus")}-${school.id}`,
            },
            update: {},
            create: {
                id: `grade-${rule.gradeName.toLowerCase().replace("+", "plus")}-${school.id}`,
                schoolId: school.id,
                ...rule,
            },
        });
    }
    console.log(`📊 Grade rules: ${gradeRules.length} rules created`);
    // Create default result template
    await prisma.resultTemplate.upsert({
        where: {
            schoolId_templateName_templateVersion: {
                schoolId: school.id,
                templateName: "Official Result Card",
                templateVersion: 1,
            },
        },
        update: {},
        create: {
            schoolId: school.id,
            templateName: "Official Result Card",
            templateVersion: 1,
            htmlContent: DEFAULT_TEMPLATE_HTML,
            cssContent: DEFAULT_TEMPLATE_CSS,
            configJson: DEFAULT_TEMPLATE_CONFIG,
            isDefault: true,
        },
    });
    console.log("📝 Default result template created");
    console.log("\n✅ Seeding complete!\n");
    console.log("Login credentials:");
    console.log("  Admin:   admin@demo-school.com / admin123");
    console.log("  Teacher: teacher@demo-school.com / teacher123");
}
main()
    .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map