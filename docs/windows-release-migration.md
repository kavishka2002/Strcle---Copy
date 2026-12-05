# LittlePaper Windows updates

LittlePaper updates directly from the public `kavishka2002/Strcle---Copy` repository. The deployed v1.0.14 checks that repository, and the new v1.0.15 feature release continues to use it. The installer keeps the `LittlePaper` product name and `lk.littlepaper.desktop` app ID.

## Test the real Windows update

Use a disposable Windows VM under the same Windows account throughout. The deployed v1.0.14 files are in `D:/PaperBloom-builds/windows-migration-v1.0.16/v1.0.14`. Use the new v1.0.15 installer, blockmap and manifest from `D:/PaperBloom-builds/windows-direct-v1.0.15/v1.0.15`. Use this direct release folder when selecting the v1.0.15 assets.

1. Install v1.0.14 and activate it with the VM test license. Record the device ID, expiry, install path, profile path, and saved localhost port. Save a CV and a sticker, change some settings, and confirm they reopen. Take a VM snapshot.
2. Copy the direct `v1.0.15` folder into `C:/update-test` in the VM. Copy `serve-windows-update-test.cjs`, `verify-desktop-release.cjs` and `desktop-release-routing.cjs` from the source checkout's `scripts` folder into `C:/update-test/tools`. Start the local test feed.

   ```powershell
   node C:/update-test/tools/serve-windows-update-test.cjs C:/update-test/v1.0.15 1.0.15
   ```

3. Find the updater configuration while LittlePaper is running. Close the app before doing the backup and config override below.

   ```powershell
   $exe = Get-Process LittlePaper | Select-Object -First 1 -ExpandProperty Path
   $config = Join-Path (Split-Path -Parent $exe) 'resources/app-update.yml'
   ```

   ```powershell
   Copy-Item -LiteralPath $config -Destination 'C:/update-test/original-app-update.yml'
   @('provider: generic', 'url: http://127.0.0.1:8787/updates/', 'updaterCacheDirName: lanka-sticker-studio-updater') |
     Set-Content -LiteralPath $config -Encoding utf8
   ```

4. Relaunch and open **Settings ? Software updates**. Click **Check for Updates**, then **Download & Install Update**. Select **Install and Restart** if offered. Confirm the app relaunches as v1.0.15 and the installed configuration shows `repo: Strcle---Copy`.
5. Confirm the same license, expiry, device ID, sign-in, install path, saved port and settings. Open and edit the saved CV and sticker, then try the new black-and-white sticker template. If a check fails, record the failure and restore the snapshot before release.

## Upload the direct v1.0.15 release

For future versions, push a stable version tag that matches the version in `package.json` and both root version entries in `package-lock.json`. GitHub Actions builds and verifies the Windows assets, then creates a draft in this same repository. Review and publish the draft as latest when it is ready for customers. A manual workflow run builds a downloadable artifact for testing.

After the VM test passes and the release is approved, open [New release in Strcle---Copy](https://github.com/kavishka2002/Strcle---Copy/releases/new). Select or create `v1.0.15` for the reviewed release commit. Use the title `LittlePaper 1.0.15`. Attach these exact three files from the direct build's `v1.0.15` folder.

- `LittlePaper-Setup-1.0.15.exe`
- `LittlePaper-Setup-1.0.15.exe.blockmap`
- `latest.yml`

Leave **Set as a pre-release** clear and choose **Save draft**. Download the draft attachments into a separate directory and compare them with the staged files.

```powershell
node scripts/verify-desktop-release.cjs 'D:/PaperBloom-builds/windows-direct-v1.0.15/v1.0.15' 1.0.15 'C:/path/to/downloaded-draft'
```

When publication is approved, publish the draft as **latest**. Keep v1.0.14 available. Verify the three public download links and run the update again on the clean v1.0.14 VM snapshot, this time using its original GitHub feed.
