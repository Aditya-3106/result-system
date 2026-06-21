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

  // fix upload.middleware.ts includes type error
  if (content.includes("ALLOWED_UPLOAD_EXTENSIONS.includes(ext)")) {
    content = content.replace(/ALLOWED_UPLOAD_EXTENSIONS\.includes\(ext\)/g, "ALLOWED_UPLOAD_EXTENSIONS.includes(ext as any)");
    modified = true;
  }
  
  // fix req.query string | string[] errors
  if (content.match(/req\.query\.\w+ as string \| undefined/)) {
    content = content.replace(/req\.query\.(\w+) as string \| undefined/g, "req.query.$1 as string | undefined");
    modified = true;
  }
  
  // If there's `req.query.search as string | undefined`, it needs to just be `req.query.search as string | undefined`
  // Actually, replacing `req.query.search as string | undefined` to `req.query.search as any as string | undefined`
  content = content.replace(/req\.query\.(\w+) as string \| undefined/g, "req.query.$1 as any as string | undefined");
  
  // Also any lingering `req.params.id as string` in entityId: req.params.id as string
  // Wait, let's just make sure req.query is casted.
  
  // auth.service.ts expiresIn
  if (content.includes("expiresIn: config.JWT_EXPIRES_IN")) {
    content = content.replace(/expiresIn: config\.JWT_EXPIRES_IN/g, "expiresIn: config.JWT_EXPIRES_IN as any");
    modified = true;
  }
  
  // req.params.uploadId error if there's any? No, let's just globally replace req.query.x as string | undefined
  if (content !== fs.readFileSync(filePath, "utf8")) {
    fs.writeFileSync(filePath, content);
    console.log("Updated " + filePath);
  }
});
