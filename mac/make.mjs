// Makes Atlas.app and Atlas-mac.zip in mac/out from the website's files and the ones in this folder.
import { packager } from '@electron/packager';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname, root = path.join(here, '..');
const out = path.join(here, 'out'), stage = path.join(out, 'stage');
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8'));
const site = /const VERSION = '([^']+)'/.exec(fs.readFileSync(path.join(root, 'src/boot.js'), 'utf8'))[1];

fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(stage, { recursive: true });
for (const f of ['main.js', 'preload.js', 'prores.js']) fs.copyFileSync(path.join(here, f), path.join(stage, f));
for (const f of ['index.html', 'src', 'media', 'docs/licenses']) fs.cpSync(path.join(root, f), path.join(stage, 'site', f), { recursive: true });
// the app always carries the website's version number
fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify({ name: pkg.name, productName: pkg.productName, version: site, main: pkg.main }));

const may = 'So Atlas can open the ProRes clips you pick.';
const [folder] = await packager({
  dir: stage, out, name: 'Atlas', platform: 'darwin', arch: 'arm64', overwrite: true, asar: true, prune: false,
  electronVersion: pkg.devDependencies.electron, appVersion: site, appBundleId: 'com.nathanetes.atlas',
  appCategoryType: 'public.app-category.video', icon: path.join(here, 'icon.icns'), darwinDarkModeSupport: true,
  extendInfo: {
    NSDesktopFolderUsageDescription: may, NSDocumentsFolderUsageDescription: may, NSDownloadsFolderUsageDescription: may,
    NSRemovableVolumesUsageDescription: may, NSNetworkVolumesUsageDescription: may,
  },
});

const app = path.join(folder, 'Atlas.app');
// Atlas is in English only
for (const f of fs.readdirSync(path.join(app, 'Contents/Resources'))) {
  if (f.endsWith('.lproj') && f !== 'en.lproj') fs.rmSync(path.join(app, 'Contents/Resources', f), { recursive: true });
}

// A Mac with Apple silicon only opens signed apps. This is the plain local kind, with no Apple
// account behind it. Off a Mac, rcodesign (apple-codesign) does the same.
const run = (tool, ...args) => execFileSync(tool, args, { stdio: 'inherit' });
if (process.platform === 'darwin') run('codesign', '--force', '--deep', '--sign', '-', app);
else run('rcodesign', 'sign', app);

const zip = path.join(out, 'Atlas-mac.zip');
fs.rmSync(zip, { force: true });
if (process.platform === 'darwin') run('ditto', '-c', '-k', '--sequesterRsrc', '--keepParent', app, zip);
else execFileSync('zip', ['-qry9', zip, 'Atlas.app'], { cwd: folder, stdio: 'inherit' });
console.log('Made ' + zip);
