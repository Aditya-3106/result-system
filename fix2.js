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

  // Fix req.params.id! -> (req.params.id as string)
  if (content.includes("req.params.id!")) {
    content = content.replace(/req\.params\.id!/g, "(req.params.id as string)");
    modified = true;
  }
  
  // Fix req.params.uploadId! -> (req.params.uploadId as string)
  if (content.includes("req.params.uploadId!")) {
    content = content.replace(/req\.params\.uploadId!/g, "(req.params.uploadId as string)");
    modified = true;
  }
  
  // Fix template.configJson cast
  if (content.includes("as TemplateConfig")) {
    content = content.replace(/as TemplateConfig/g, "as unknown as TemplateConfig");
    modified = true;
  }

  // Also replace any lingering req.params.id (without !) that is passed to entityId
  if (content.match(/entityId: req\.params\.id[,}]/)) {
    content = content.replace(/entityId: req\.params\.id([,}])/g, "entityId: req.params.id as string$1");
    modified = true;
  }

  if (modified) {
    fs.writeFileSync(filePath, content);
    console.log("Updated " + filePath);
  }
});
