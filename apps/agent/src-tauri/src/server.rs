use axum::{routing::get, Json, Router};
use serde_json::{json, Value};
use tauri::AppHandle;
use tokio::net::TcpListener;
use tower_http::cors::CorsLayer;

pub async fn start(_handle: AppHandle) {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let port = listener.local_addr().unwrap().port();

    write_lock_file(port).await;

    tracing::info!("LensDB agent listening on port {}", port);

    let app = Router::new()
        .route("/api/health", get(health))
        .route("/api/status", get(status))
        .route("/api/port", get(move || async move { Json(json!({ "port": port })) }))
        .layer(CorsLayer::permissive());

    axum::serve(listener, app).await.unwrap();
}

async fn write_lock_file(port: u16) {
    let lock = json!({
        "port": port,
        "pid": std::process::id(),
        "version": "0.0.1"
    });

    let path = lock_file_path();
    if let Some(parent) = path.parent() {
        tokio::fs::create_dir_all(parent).await.ok();
    }
    tokio::fs::write(&path, lock.to_string()).await.ok();
    tracing::info!("Lock file written to {:?}", path);
}

pub fn lock_file_path() -> std::path::PathBuf {
    let home = std::env::var("HOME").unwrap_or_else(|_| ".".to_string());
    std::path::PathBuf::from(home).join(".lensdb").join("agent.lock")
}

async fn health() -> Json<Value> {
    Json(json!({ "status": "ok" }))
}

async fn status() -> Json<Value> {
    Json(json!({
        "agent": "lensdb-agent",
        "version": "0.0.1",
        "connections": [],
        "environments": []
    }))
}
