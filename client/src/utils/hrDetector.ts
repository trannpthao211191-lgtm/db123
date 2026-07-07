import { ColumnInfo, HRColumnMapping, HRMetrics } from '../types';

const hrKeywords: Record<keyof HRColumnMapping, string[]> = {
  age: ['age', 'tuổi', 'tuoi'],
  gender: ['gender', 'giới tính', 'gioi tinh', 'sex'],
  department: ['department', 'dept', 'phòng ban', 'phong ban', 'bộ phận', 'bo phan'],
  salary: ['salary', 'lương', 'luong', 'pay', 'wage', 'thu nhập', 'compensation', 'thù lao'],
  performance: ['performance', 'hiệu suất', 'hieu suat', 'rating', 'đánh giá', 'kpi'],
  experience: ['experience', 'kinh nghiệm', 'kinh nghiem', 'years', 'thâm niên', 'tham nien'],
  education: ['education', 'học vấn', 'hoc van', 'degree', 'bằng cấp', 'trình độ'],
  jobLevel: ['job level', 'level', 'cấp bậc', 'cap bac'],
  position: ['position', 'vị trí', 'vi tri', 'chức vụ', 'chuc vu', 'title', 'job title'],
  location: ['location', 'địa điểm', 'dia diem', 'city', 'thành phố', 'thanh pho', 'office', 'văn phòng', 'chi nhánh'],
  status: ['status', 'trạng thái', 'trang thai', 'active', 'employment'],
  joiningDate: ['joining', 'join date', 'hire date', 'ngày vào', 'ngay vao', 'start date', 'ngày tuyển', 'ngay tuyen', 'onboard'],
  resignationDate: ['resign', 'termination', 'leave date', 'ngày nghỉ', 'ngay nghi', 'end date', 'ngày rời', 'ngay roi', 'exit', 'turnover'],
  manager: ['manager', 'quản lý', 'quan ly', 'supervisor', 'lead', 'trưởng'],
  employeeName: ['employee name', 'tên', 'ten', 'name', 'họ tên', 'ho ten', 'full name'],
  employeeId: ['employee id', 'emp id', 'mã nv', 'ma nv', 'id', 'mã nhân viên']
};

export function isHRDataset(columns: ColumnInfo[]): boolean {
  let matchedCategories = 0;
  
  Object.keys(hrKeywords).forEach(key => {
    const keywords = hrKeywords[key as keyof HRColumnMapping];
    const match = columns.some(col => {
      const colName = col.name.toLowerCase();
      return keywords.some(kw => colName.includes(kw));
    });
    if (match) matchedCategories++;
  });
  
  // Consider it an HR dataset if it matches at least 3 HR specific categories
  return matchedCategories >= 3;
}

export function mapHRColumns(columns: ColumnInfo[], data: any[]): HRColumnMapping {
  const mapping: HRColumnMapping = {};
  
  Object.keys(hrKeywords).forEach(key => {
    const keywords = hrKeywords[key as keyof HRColumnMapping];
    const match = columns.find(col => {
      const colName = col.name.toLowerCase();
      return keywords.some(kw => colName.includes(kw));
    });
    
    if (match) {
      mapping[key as keyof HRColumnMapping] = match.name;
    }
  });
  
  return mapping;
}

export function calculateHRMetrics(data: any[], mapping: HRColumnMapping): HRMetrics {
  const metrics: HRMetrics = {
    headcount: data.length,
    genderDistribution: {},
    departmentDistribution: {},
    avgSalary: 0,
    medianSalary: 0,
    avgAge: 0,
    ageDistribution: { '18-25': 0, '26-35': 0, '36-45': 0, '46-55': 0, '55+': 0 },
    avgExperience: 0,
    turnoverRate: 0,
    retentionRate: 1,
    performanceDistribution: {},
    educationDistribution: {},
    locationDistribution: {},
    salaryByDepartment: {},
    salaryByGender: {},
    hiringTrend: {},
    attritionTrend: {}
  };
  
  if (data.length === 0) return metrics;

  let totalSalary = 0;
  let salaryCount = 0;
  let totalAge = 0;
  let ageCount = 0;
  let totalExp = 0;
  let expCount = 0;
  let resignCount = 0;
  const salaries: number[] = [];
  
  const deptSalarySum: Record<string, number> = {};
  const deptSalaryCount: Record<string, number> = {};
  const genderSalarySum: Record<string, number> = {};
  const genderSalaryCount: Record<string, number> = {};

  data.forEach(row => {
    // Gender
    if (mapping.gender && row[mapping.gender]) {
      const gender = String(row[mapping.gender]);
      metrics.genderDistribution[gender] = (metrics.genderDistribution[gender] || 0) + 1;
    }
    
    // Department
    if (mapping.department && row[mapping.department]) {
      const dept = String(row[mapping.department]);
      metrics.departmentDistribution[dept] = (metrics.departmentDistribution[dept] || 0) + 1;
    }
    
    // Salary
    if (mapping.salary && row[mapping.salary]) {
      const salary = Number(row[mapping.salary]);
      if (!isNaN(salary)) {
        totalSalary += salary;
        salaryCount++;
        salaries.push(salary);
        
        if (mapping.department && row[mapping.department]) {
          const dept = String(row[mapping.department]);
          deptSalarySum[dept] = (deptSalarySum[dept] || 0) + salary;
          deptSalaryCount[dept] = (deptSalaryCount[dept] || 0) + 1;
        }
        
        if (mapping.gender && row[mapping.gender]) {
          const gender = String(row[mapping.gender]);
          genderSalarySum[gender] = (genderSalarySum[gender] || 0) + salary;
          genderSalaryCount[gender] = (genderSalaryCount[gender] || 0) + 1;
        }
      }
    }
    
    // Age
    if (mapping.age && row[mapping.age]) {
      const age = Number(row[mapping.age]);
      if (!isNaN(age)) {
        totalAge += age;
        ageCount++;
        
        if (age <= 25) metrics.ageDistribution['18-25']++;
        else if (age <= 35) metrics.ageDistribution['26-35']++;
        else if (age <= 45) metrics.ageDistribution['36-45']++;
        else if (age <= 55) metrics.ageDistribution['46-55']++;
        else metrics.ageDistribution['55+']++;
      }
    }
    
    // Experience
    if (mapping.experience && row[mapping.experience]) {
      const exp = Number(row[mapping.experience]);
      if (!isNaN(exp)) {
        totalExp += exp;
        expCount++;
      }
    }
    
    // Turnover
    if (mapping.resignationDate && row[mapping.resignationDate]) {
      resignCount++;
      const resDate = new Date(row[mapping.resignationDate]);
      if (!isNaN(resDate.getTime())) {
        const year = resDate.getFullYear().toString();
        metrics.attritionTrend[year] = (metrics.attritionTrend[year] || 0) + 1;
      }
    }
    
    // Performance
    if (mapping.performance && row[mapping.performance]) {
      const perf = String(row[mapping.performance]);
      metrics.performanceDistribution[perf] = (metrics.performanceDistribution[perf] || 0) + 1;
    }
    
    // Education
    if (mapping.education && row[mapping.education]) {
      const edu = String(row[mapping.education]);
      metrics.educationDistribution[edu] = (metrics.educationDistribution[edu] || 0) + 1;
    }
    
    // Location
    if (mapping.location && row[mapping.location]) {
      const loc = String(row[mapping.location]);
      metrics.locationDistribution[loc] = (metrics.locationDistribution[loc] || 0) + 1;
    }
    
    // Hiring trend
    if (mapping.joiningDate && row[mapping.joiningDate]) {
      const joinDate = new Date(row[mapping.joiningDate]);
      if (!isNaN(joinDate.getTime())) {
        const year = joinDate.getFullYear().toString();
        metrics.hiringTrend[year] = (metrics.hiringTrend[year] || 0) + 1;
      }
    }
  });

  if (salaryCount > 0) {
    metrics.avgSalary = totalSalary / salaryCount;
    salaries.sort((a, b) => a - b);
    metrics.medianSalary = salaries.length % 2 === 0 
      ? (salaries[salaries.length/2 - 1] + salaries[salaries.length/2]) / 2 
      : salaries[Math.floor(salaries.length/2)];
  }
  
  if (ageCount > 0) metrics.avgAge = totalAge / ageCount;
  if (expCount > 0) metrics.avgExperience = totalExp / expCount;
  
  if (data.length > 0) {
    metrics.turnoverRate = resignCount / data.length;
    metrics.retentionRate = 1 - metrics.turnoverRate;
  }
  
  Object.keys(deptSalarySum).forEach(dept => {
    metrics.salaryByDepartment[dept] = deptSalarySum[dept] / deptSalaryCount[dept];
  });
  
  Object.keys(genderSalarySum).forEach(gender => {
    metrics.salaryByGender[gender] = genderSalarySum[gender] / genderSalaryCount[gender];
  });

  return metrics;
}
