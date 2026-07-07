import * as XLSX from 'xlsx';

export async function parseExcelFile(file: File): Promise<{ sheetNames: string[]; sheets: Record<string, any[]> }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        
        const sheetNames = workbook.SheetNames;
        const sheets: Record<string, any[]> = {};
        
        sheetNames.forEach(sheetName => {
          const worksheet = workbook.Sheets[sheetName];
          sheets[sheetName] = XLSX.utils.sheet_to_json(worksheet, { defval: null });
        });
        
        resolve({ sheetNames, sheets });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}
