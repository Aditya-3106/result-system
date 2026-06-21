import { read, utils } from "xlsx";

/**
 * Parses an Excel file into an array of JSON objects.
 * Automatically strips whitespace from headers.
 * 
 * @param file The uploaded file
 * @param requiredHeaders Array of header names that must exist in the file
 */
export async function parseExcelToJSON(file: File, requiredHeaders: string[] = []): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = read(data, { type: "binary" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON with raw strings
        const json = utils.sheet_to_json<any>(worksheet, { defval: "" });
        
        if (json.length === 0) {
          throw new Error("The Excel file is empty");
        }

        // Validate required headers against the first row
        if (requiredHeaders.length > 0) {
          const actualHeaders = Object.keys(json[0]).map(h => h.trim());
          const missing = requiredHeaders.filter(req => !actualHeaders.includes(req));
          if (missing.length > 0) {
            throw new Error(`Missing required columns: ${missing.join(", ")}`);
          }
        }
        
        resolve(json);
      } catch (err: any) {
        reject(err);
      }
    };
    
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsBinaryString(file);
  });
}
