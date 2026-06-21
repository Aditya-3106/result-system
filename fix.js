const fs = require("fs");
const path = require("path");

function walkSync(currentDirPath, callback) {
  fs.readdirSync(currentDirPath).forEach((name) => {
    const filePath = path.join(currentDirPath, name);
    const stat = fs.statSync(filePath);
    if (stat.isFile()) {
      callback(filePath, stat);
    } else if (stat.isDirectory()) {
      walkSync(filePath, callback);
    }
  });
}

walkSync("apps/backend/src", (filePath) => {
  if (!filePath.endsWith(".ts")) return;
  let content = fs.readFileSync(filePath, "utf8");
  let modified = false;

  if (content.match(/export const \w+Routes = router;/)) {
    content = content.replace(/(export const \w+Routes) = router;/g, "$1: import('express').Router = router;");
    modified = true;
  }
  
  if (content.match(/export const uploadExcel = multer\(\{/)) {
    content = content.replace(/export const uploadExcel = multer\(\{/g, "export const uploadExcel: import('express').RequestHandler = multer({");
    modified = true;
  }

  if (modified) {
    fs.writeFileSync(filePath, content);
    console.log("Updated " + filePath);
  }
});
