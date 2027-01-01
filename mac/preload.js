// What the page can ask the Mac for. On the website window.AtlasMac doesn't exist.
const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('AtlasMac', {
  // an address the page can fetch a playable copy of a ProRes clip from, or '' if it couldn't be made
  prores: async (file) => {
    const { id } = await ipcRenderer.invoke('prores', webUtils.getPathForFile(file));
    return id ? '/clip/' + id : '';
  },
  stopProres: () => ipcRenderer.send('prores-stop'),
});
