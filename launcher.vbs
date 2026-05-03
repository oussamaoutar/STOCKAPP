' EnsamAppro Launcher - Runs the app without a scary console window
' This VBS wrapper starts launcher.bat minimized

Set WshShell = CreateObject("WScript.Shell")
WshShell.Run Chr(34) & CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName) & "\launcher.bat" & Chr(34), 7, False
