# ============================================
#   StockApp - Desktop Shortcut Installer
# ============================================
# Run this script ONCE to create a desktop shortcut

$appDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$desktopPath = [Environment]::GetFolderPath("Desktop")

# ---- Step 1: Convert PNG icon to ICO ----
$pngPath = Join-Path $appDir "app-icon.png"
$icoPath = Join-Path $appDir "app-icon.ico"

if (Test-Path $pngPath) {
    try {
        Add-Type -AssemblyName System.Drawing
        $png = [System.Drawing.Image]::FromFile($pngPath)
        
        $memStream = New-Object System.IO.MemoryStream
        $writer = New-Object System.IO.BinaryWriter($memStream)
        
        # ICO header
        $writer.Write([UInt16]0)     # Reserved
        $writer.Write([UInt16]1)     # Type: ICO
        $writer.Write([UInt16]1)     # Number of images
        
        # Resize to 256x256
        $bmp = New-Object System.Drawing.Bitmap($png, 256, 256)
        $pngStream = New-Object System.IO.MemoryStream
        $bmp.Save($pngStream, [System.Drawing.Imaging.ImageFormat]::Png)
        $pngBytes = $pngStream.ToArray()
        
        # ICO directory entry
        $writer.Write([byte]0)           # Width (0 = 256)
        $writer.Write([byte]0)           # Height (0 = 256)  
        $writer.Write([byte]0)           # Color palette
        $writer.Write([byte]0)           # Reserved
        $writer.Write([UInt16]1)         # Color planes
        $writer.Write([UInt16]32)        # Bits per pixel
        $writer.Write([UInt32]$pngBytes.Length)  # Image size
        $writer.Write([UInt32]22)        # Offset (6 + 16 = 22)
        
        # Image data
        $writer.Write($pngBytes)
        $writer.Flush()
        
        [System.IO.File]::WriteAllBytes($icoPath, $memStream.ToArray())
        
        $pngStream.Dispose()
        $bmp.Dispose()
        $png.Dispose()
        $memStream.Dispose()
        
        Write-Host "[OK] Icon created: $icoPath" -ForegroundColor Green
    }
    catch {
        Write-Host "[WARNING] Could not convert icon: $_" -ForegroundColor Yellow
        $icoPath = $null
    }
}
else {
    Write-Host "[INFO] No icon image found at $pngPath, using default icon" -ForegroundColor Yellow
    $icoPath = $null
}

# ---- Step 2: Create Desktop Shortcut ----
$shortcutPath = Join-Path $desktopPath "StockApp.lnk"

# Remove old shortcut if it exists (in case of rename)
$oldShortcut = Join-Path $desktopPath "EnsamAppro.lnk"
if (Test-Path $oldShortcut) {
    Remove-Item $oldShortcut -Force
    Write-Host "[OK] Removed old 'EnsamAppro' shortcut" -ForegroundColor Yellow
}

$WScriptShell = New-Object -ComObject WScript.Shell
$shortcut = $WScriptShell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = Join-Path $appDir "launcher.vbs"
$shortcut.WorkingDirectory = $appDir
$shortcut.Description = "StockApp - Stock Management System"
$shortcut.WindowStyle = 7  # Minimized

if ($icoPath -and (Test-Path $icoPath)) {
    $shortcut.IconLocation = "$icoPath,0"
}

$shortcut.Save()

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Desktop shortcut created successfully!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Look for 'StockApp' on your Desktop." -ForegroundColor White
Write-Host "  Double-click it to start the app!" -ForegroundColor White
Write-Host ""
Write-Host "  Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
