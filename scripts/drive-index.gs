// Paste into script.google.com and run exportSheets once after upload.
function exportSheets() {
  const folder = DriveApp.getFolderById("PASTE_FOLDER_ID_HERE");
  const files = folder.getFiles();
  const ids = {};
  while (files.hasNext()) {
    const file = files.next();
    if (/^[a-f0-9]{64}\.webp$/.test(file.getName())) {
      ids[file.getName()] = file.getId();
    }
  }
  const count = Object.keys(ids).length;
  if (!count) throw new Error("No sheet WebP files found");
  const index = DriveApp.createFile("sheet-drive.json", JSON.stringify(ids), MimeType.PLAIN_TEXT);
  console.log(count + " images. Download this index: " + index.getUrl());
}
