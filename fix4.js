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

  if (content.includes("entityId: req.params.id")) {
    content = content.replace(/entityId: req\.params\.id/g, "entityId: (req.params.id as string)");
    modified = true;
  }
  
  if (modified) {
    fs.writeFileSync(filePath, content);
    console.log("Updated " + filePath);
  }
});
