use tauri::Manager;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

// Prevent window from being hidden/suspended on macOS
#[tauri::command]
fn prevent_app_nap(window: tauri::Window) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        window.set_visible_on_all_workspaces(false).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .invoke_handler(tauri::generate_handler![greet, prevent_app_nap])
        .setup(|app| {
            #[cfg(target_os = "macos")]
            {
                // Get the main window and ensure it stays active
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
