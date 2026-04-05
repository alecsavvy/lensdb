use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct AgentHello {
    pub version: String,
    pub token: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AgentHeartbeat {
    pub timestamp: u64,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum AgentMessage {
    Hello(AgentHello),
    Heartbeat(AgentHeartbeat),
}
