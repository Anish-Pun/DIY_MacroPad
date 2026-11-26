#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include "web_config.h"
#include "wifi_config.h"
#include "web_assets.h"

static WebServer server(80);
static Preferences prefs;
static KeyAction g_keymap[NUM_SWITCHES];

static const char* NVS_NS = "macropad";
static const char* NVS_KEY = "keymap";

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
  } else {
    Serial.println("No saved keymap in NVS, using defaults");
  }
  prefs.end();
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

static String escape_json(const String& s) {
  String out;
  for (size_t i = 0; i < s.length(); i++) {
    char c = s[i];
    if (c == '"') out += "\\\"";
    else if (c == '\\') out += "\\\\";
    else if (c == '\n') out += "\\n";
    else if (c == '\r') out += "\\r";
    else if (c == '\t') out += "\\t";
    else out += c;
  }
  return out;
}

static void handle_api_get() {
  send_cors();
  String json = "{\"switches\":[";
  for (size_t i = 0; i < NUM_SWITCHES; i++) {
    if (i > 0) json += ",";
    json += "{\"index\":" + String(i)
         + ",\"pin\":" + String(SWITCH_PINS[i])
         + ",\"type\":" + String(g_keymap[i].action_type)
         + ",\"mod\":" + String(g_keymap[i].modifier)
         + ",\"key\":" + String(g_keymap[i].key_code)
         + ",\"icon\":\"" + escape_json(String(g_keymap[i].icon)) + "\""
         + ",\"text\":\"" + escape_json(String(g_keymap[i].text)) + "\""
         + "}";
  }
  json += "]}";
  server.send(200, "application/json", json);
}

static void handle_api_save() {
  send_cors();
  if (!server.hasArg("plain")) {
    server.send(400, "application/json", "{\"error\":\"no body\"}");
    return;
  }
  String body = server.arg("plain");
  int pos = 0;
  for (size_t i = 0; i < NUM_SWITCHES; i++) {
    int m = body.indexOf("\"mod\":", pos);
    int k = body.indexOf("\"key\":", pos);
    if (m < 0 || k < 0) break;
    int mod_val = body.substring(m + 6).toInt();
    int key_val = body.substring(k + 6).toInt();
    g_keymap[i].modifier = (uint8_t)mod_val;
    g_keymap[i].key_code = (uint8_t)key_val;

    // Parse action_type
    int t = body.indexOf("\"type\":", pos);
    if (t >= 0 && t < m) {
      g_keymap[i].action_type = (uint8_t)body.substring(t + 6).toInt();
    } else {
      g_keymap[i].action_type = ACTION_KEYBOARD;
    }

    // Parse icon field
    int ic = body.indexOf("\"icon\":", k);
    if (ic >= 0 && ic < k + 15) {
      int start = body.indexOf('"', ic + 7);
      if (start >= 0) {
        int end = body.indexOf('"', start + 1);
        if (end >= 0) {
          String icon_val = body.substring(start + 1, end);
          icon_val.toCharArray(g_keymap[i].icon, MAX_ICON_LEN);
        }
      }
    } else {
      g_keymap[i].icon[0] = '\0';
    }

    // Parse text field
    g_keymap[i].text[0] = '\0';
    int tx = body.indexOf("\"text\":", k > m ? k : m);
    if (tx >= 0) {
      int start = body.indexOf('"', tx + 7);
      if (start >= 0) {
        int end = body.indexOf('"', start + 1);
        if (end >= 0) {
          String text_val = body.substring(start + 1, end);
          text_val.toCharArray(g_keymap[i].text, MAX_TEXT_LEN);
        }
      }
    }

    pos = (k > m ? k : m) + 1;
  }
  save_to_nvs();
  server.send(200, "application/json", "{\"status\":\"ok\"}");
}

static void handle_api_options() {
  send_cors();
  server.send(204);
}

void web_config_init() {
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
