import { exec } from 'child_process';
import { platform } from 'os';
import * as crypto from 'crypto';
import * as os from 'os';
import * as fs from 'fs';
import * as path from 'path';

function windowsFolderPicker(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const script = `
Add-Type -AssemblyName System.Windows.Forms
$dialog = New-Object System.Windows.Forms.FolderBrowserDialog
$dialog.Description = "Select the codebase folder to scan"
$dialog.UseDescriptionForTitle = $true
$dialog.RootFolder = [System.Environment+SpecialFolder]::MyComputer
$dialog.ShowNewFolderButton = $false

# Hidden top-most owner window forces the picker to appear in front
$owner = New-Object System.Windows.Forms.Form
$owner.TopMost    = $true
$owner.MinimizeBox = $false
$owner.MaximizeBox = $false
$owner.ShowInTaskbar = $false
$owner.WindowState = [System.Windows.Forms.FormWindowState]::Minimized
$owner.Show()
$owner.BringToFront()
[System.Windows.Forms.Application]::DoEvents()

$result = $dialog.ShowDialog($owner)
$owner.Dispose()

if ($result -eq [System.Windows.Forms.DialogResult]::OK) {
    Write-Output $dialog.SelectedPath
}
`;

    // SEC-014: use cryptographically random name to prevent temp-file collisions
    const randomId = crypto.randomUUID().replace(/-/g, '');
    const tmpFile  = path.join(os.tmpdir(), `codescan_browse_${randomId}.ps1`);

    try {
      // SEC-014: write with restricted permissions (owner read/write only on Linux;
      // on Windows the ACL is set by the OS for the user's temp directory)
      fs.writeFileSync(tmpFile, script, { encoding: 'utf-8', mode: 0o600 });
    } catch (e: unknown) {
      return reject(new Error(`Cannot write temp script: ${(e as Error).message}`));
    }

    const cmd = `powershell -NoProfile -sta -ExecutionPolicy Bypass -File "${tmpFile}"`;

    exec(cmd, { timeout: 120000 }, (err, stdout, stderr) => {
      // SEC-014: always clean up in the callback (finally-equivalent for exec)
      try { fs.unlinkSync(tmpFile); } catch { /* ignore cleanup errors */ }

      const selected = stdout?.trim();
      if (selected) return resolve(selected);
      if (err) return reject(new Error(stderr?.trim() || err.message));
      resolve(null); // user cancelled
    });
  });
}

export function openFolderPicker(): Promise<string | null> {
  const os_platform = platform();

  if (os_platform === 'win32') {
    return windowsFolderPicker();
  }

  if (os_platform === 'darwin') {
    return new Promise((resolve) => {
      exec(
        `osascript -e 'POSIX path of (choose folder with prompt "Select the codebase folder to scan")'`,
        { timeout: 120000 },
        (_err, stdout) => resolve(stdout?.trim().replace(/\/$/, '') || null)
      );
    });
  }

  // Linux — try zenity, fall back to kdialog
  return new Promise((resolve) => {
    exec('which zenity', (zenityErr) => {
      const cmd = zenityErr
        ? `kdialog --getexistingdirectory "$HOME" --title "Select codebase folder"`
        : `zenity --file-selection --directory --title="Select codebase folder"`;
      exec(cmd, { timeout: 120000 }, (_e, stdout) => resolve(stdout?.trim() || null));
    });
  });
}
