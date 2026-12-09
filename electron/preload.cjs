const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("littlePaperDesktop", Object.freeze({
  isDesktop: true,
  getActivationStatus: () => ipcRenderer.invoke("activation-status"),
  activateLicense: code => ipcRenderer.invoke("activate-license", code),
  printCurrentPage: options => ipcRenderer.invoke("print-current-page", options),
  saveCurrentPagePdf: (options, name) => ipcRenderer.invoke("save-current-page-pdf", options, name),
  printWithDialog: options => ipcRenderer.invoke("print-with-dialog", options),
  printResource: url => ipcRenderer.invoke("print-resource", url),
  printPdfData: pdfData => ipcRenderer.invoke("print-pdf-data", pdfData),
  getUpdateInfo: () => ipcRenderer.invoke("get-update-info"),
  checkForUpdates: () => ipcRenderer.invoke("check-for-updates"),
  downloadUpdate: () => ipcRenderer.invoke("download-update"),
  installUpdate: () => ipcRenderer.invoke("install-update"),
  dismissUpdate: version => ipcRenderer.invoke("dismiss-update", version),
  downloadDrivePdf: request => ipcRenderer.invoke("download-drive-pdf", request),
  onDrivePdfDownloadProgress: callback => {
    if (typeof callback !== "function") {
      throw new TypeError("A Drive PDF download progress listener is required.");
    }
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on("drive-pdf-download-progress", listener);
    return () => ipcRenderer.removeListener("drive-pdf-download-progress", listener);
  },
  onUpdateStatus: callback => {
    if (typeof callback !== "function") {
      throw new TypeError("An update status listener is required.");
    }
    const listener = (_event, status) => callback(status);
    ipcRenderer.on("update-status", listener);
    return () => ipcRenderer.removeListener("update-status", listener);
  }
}));
