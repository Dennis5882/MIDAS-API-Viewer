// The viewer is a static web UI bundled into the binary. Native pieces:
// - opener: official article and GitHub links open in the system browser
// - updater + process: the installed app updates itself from GitHub Releases and restarts
// - install_kind: tells the UI whether it runs from the installer's folder or as a portable exe

/// "installed" when the exe sits next to the NSIS uninstaller, else "portable".
/// The portable exe can only be told about new versions; replacing it is up to the user.
#[tauri::command]
fn install_kind() -> &'static str {
    let installed = std::env::current_exe()
        .ok()
        .and_then(|exe| exe.parent().map(|dir| dir.join("uninstall.exe").exists()))
        .unwrap_or(false);
    if installed { "installed" } else { "portable" }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![install_kind])
        .run(tauri::generate_context!())
        .expect("error while running MIDAS API Manual Viewer");
}
