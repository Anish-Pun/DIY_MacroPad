#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include <ArduinoJson.h>
#include "web_config.h"
#include "wifi_config.h"
#include "web_assets.h"

static WebServer server(80);
static Preferences prefs;
static KeyAction g_keymap[NUM_SWITCHES];
static BleHid* g_ble = nullptr;

static const char* NVS_NS = "macropad";
static const char* NVS_KEY = "keymap";

// Keymap layout before labels were added (v0.2.0 and older), for migrating NVS
struct KeyActionV1 {
  uint8_t action_type;
  uint8_t modifier;
  uint8_t key_code;
  char icon[MAX_ICON_LEN];
  char text[MAX_TEXT_LEN];
};

// Older keymaps stored one modifier as a key code (KEY_LEFT_CTRL..KEY_RIGHT_GUI)
static uint8_t normalize_mod(uint8_t mod) {
  if (mod >= KEY_LEFT_CTRL && mod <= KEY_RIGHT_GUI) return 1 << ((mod - KEY_LEFT_CTRL) % 4);
  return mod & 0x0F;
}

// BLE Keyboard adds Shift for uppercase ASCII, so letters are stored lowercase
// (Ctrl+'C' would otherwise be sent as Ctrl+Shift+C).
static uint8_t normalize_key(uint8_t code) {
  return (code >= 'A' && code <= 'Z') ? code + ('a' - 'A') : code;
}

static void save_to_nvs() {
  prefs.begin(NVS_NS, false);
  prefs.putBytes(NVS_KEY, g_keymap, sizeof(g_keymap));
  prefs.end();
  Serial.println("Keymap saved to NVS");
}

static void load_from_nvs() {
  prefs.begin(NVS_NS, true);
  size_t sz = prefs.getBytesLength(NVS_KEY);
  if (sz == sizeof(g_keymap)) {
    prefs.getBytes(NVS_KEY, g_keymap, sizeof(g_keymap));
    Serial.println("Keymap loaded from NVS");
  } else if (sz == sizeof(KeyActionV1) * NUM_SWITCHES) {
    KeyActionV1 old[NUM_SWITCHES];
    prefs.getBytes(NVS_KEY, old, sizeof(old));
    for (size_t i = 0; i < NUM_SWITCHES; i++) {
      g_keymap[i].action_type = old[i].action_type;
      g_keymap[i].modifier = old[i].modifier;
      g_keymap[i].key_code = old[i].key_code;
      memcpy(g_keymap[i].icon, old[i].icon, MAX_ICON_LEN);
      memcpy(g_keymap[i].text, old[i].text, MAX_TEXT_LEN);
      g_keymap[i].label[0] = '\0';
    }
    Serial.println("Keymap migrated from older format");
  } else {
    Serial.println("No saved keymap in NVS, using defaults");
  }
  prefs.end();

  for (KeyAction& action : g_keymap) {
    action.modifier = normalize_mod(action.modifier);
    action.key_code = normalize_key(action.key_code);
  }
}

static void send_cors() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
}

// Serves the dashboard built from web/ (embedded gzipped by scripts/embed_web.py)
static void serve_asset(const WebAsset& asset) {
    bool hashed = strncmp(asset.path, "/assets/", 8) == 0;  // Vite adds content hashes here
    server.sendHeader("Content-Encoding", "gzip");
    server.sendHeader("Cache-Control", hashed ? "public, max-age=31536000, immutable" : "no-cache");
    server.send_P(200, asset.content_type, (PGM_P)asset.data, asset.len);
}

static void register_dashboard() {
    for (size_t i = 0; i < WEB_ASSET_COUNT; i++) {
        const WebAsset* asset = &WEB_ASSETS[i];
        server.on(asset->path, HTTP_GET, [asset]() { serve_asset(*asset); });
        if (strcmp(asset->path, "/index.html") == 0) {
            server.on("/", HTTP_GET, [asset]() { serve_asset(*asset); });
        }
    }
}

static void handle_api_get() {
  send_cors();
  JsonDocument doc;
  JsonArray switches = doc["switches"].to<JsonArray>();
  for (size_t i = 0; i < NUM_SWITCHES; i++) {
    JsonObject sw = switches.add<JsonObject>();
    sw["index"] = i;
    sw["pin"] = SWITCH_PINS[i];
    sw["type"] = g_keymap[i].action_type;
    sw["mod"] = g_keymap[i].modifier;
    sw["key"] = g_keymap[i].key_code;
    sw["icon"] = g_keymap[i].icon;
    sw["text"] = g_keymap[i].text;
    sw["label"] = g_keymap[i].label;
  }
  String json;
  serializeJson(doc, json);
  server.send(200, "application/json", json);
}

static void handle_api_save() {
  send_cors();
  if (!server.hasArg("plain")) {
    server.send(400, "application/json", "{\"error\":\"no body\"}");
    return;
  }

  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, server.arg("plain"));
  JsonArray switches = doc["switches"];
  if (err || switches.isNull()) {
    server.send(400, "application/json", "{\"error\":\"invalid JSON\"}");
    return;
  }

  size_t i = 0;
  for (JsonObject sw : switches) {
    if (i >= NUM_SWITCHES) break;
    KeyAction& action = g_keymap[i++];
    uint8_t type = sw["type"] | ACTION_KEYBOARD;
    action.action_type = type <= ACTION_DISCORD ? type : ACTION_KEYBOARD;
    action.modifier = normalize_mod(sw["mod"] | 0);
    action.key_code = normalize_key(sw["key"] | 0);
    strlcpy(action.icon, sw["icon"] | "", MAX_ICON_LEN);
    strlcpy(action.text, sw["text"] | "", MAX_TEXT_LEN);
    strlcpy(action.label, sw["label"] | "", MAX_LABEL_LEN);
  }
  save_to_nvs();
  server.send(200, "application/json", "{\"status\":\"ok\"}");
}

static void handle_api_status() {
  send_cors();
  JsonDocument doc;
  doc["firmware"] = FIRMWARE_VERSION;
  doc["ble_name"] = g_ble ? g_ble->name() : "";
  doc["ble_connected"] = g_ble && g_ble->is_connected();
  doc["ip"] = WiFi.localIP().toString();
  doc["wifi_rssi"] = WiFi.RSSI();
  doc["uptime_s"] = millis() / 1000;
  doc["free_heap"] = ESP.getFreeHeap();
  doc["num_switches"] = NUM_SWITCHES;
  String json;
  serializeJson(doc, json);
  server.send(200, "application/json", json);
}

// Restores the default keymap from config.h
static void handle_api_reset() {
  send_cors();
  for (size_t i = 0; i < NUM_SWITCHES; i++) g_keymap[i] = SWITCH_ACTIONS[i];
  save_to_nvs();
  server.send(200, "application/json", "{\"status\":\"ok\"}");
}

static void handle_api_options() {
  send_cors();
  server.send(204);
}

void web_config_init(BleHid& ble) {
    g_ble = &ble;
    for (size_t i = 0; i < NUM_SWITCHES; i++) g_keymap[i] = SWITCH_ACTIONS[i];
    load_from_nvs();

    WiFi.mode(WIFI_STA);
    WiFi.begin(WIFI_SSID, WIFI_PASS);
    Serial.print("Connecting to ");
    Serial.print(WIFI_SSID);
    int attempts = 0;
    while (WiFi.status() != WL_CONNECTED && attempts < 40) {
        delay(500);
        Serial.print(".");
        attempts++;
    }

    if (WiFi.status() == WL_CONNECTED) {
        Serial.println("\nWiFi connected");
        Serial.print("IP: http://");
        Serial.println(WiFi.localIP());
    } else {
        Serial.println("\nWiFi connection failed — check wifi_config.h");
    }

    register_dashboard();
    server.on("/api/keymap", HTTP_GET, handle_api_get);
    server.on("/api/keymap", HTTP_POST, handle_api_save);
    server.on("/api/keymap", HTTP_OPTIONS, handle_api_options);
    server.on("/api/status", HTTP_GET, handle_api_status);
    server.on("/api/reset", HTTP_POST, handle_api_reset);
    server.on("/api/reset", HTTP_OPTIONS, handle_api_options);
    server.begin();
    Serial.println("Web server started");
}

void web_config_handle_client() {
    server.handleClient();
}

const KeyAction& web_config_get_action(size_t index) {
    return g_keymap[index];
}

void web_config_set_action(size_t index, uint8_t action_type, uint8_t modifier, uint8_t key_code, const char* icon, const char* text) {
    if (index < NUM_SWITCHES) {
        g_keymap[index].action_type = action_type;
        g_keymap[index].modifier = modifier;
        g_keymap[index].key_code = key_code;
        if (icon) {
            strncpy(g_keymap[index].icon, icon, MAX_ICON_LEN - 1);
            g_keymap[index].icon[MAX_ICON_LEN - 1] = '\0';
        } else {
            g_keymap[index].icon[0] = '\0';
        }
        if (text) {
            strncpy(g_keymap[index].text, text, MAX_TEXT_LEN - 1);
            g_keymap[index].text[MAX_TEXT_LEN - 1] = '\0';
        } else {
            g_keymap[index].text[0] = '\0';
        }
        save_to_nvs();
    }
}
