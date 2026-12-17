// The viewer is a static web UI bundled into the binary; the only native
// capability it needs is opening official article links in the system browser.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("error while running MIDAS API Manual Viewer");
}
