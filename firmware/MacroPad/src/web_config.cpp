#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include "web_config.h"
#include "wifi_config.h"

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

static const char* MOD_LABELS[] = {"None", "Win", "Ctrl", "Shift", "Alt"};
static const uint8_t MOD_VALS[]   = {0, KEY_LEFT_GUI, KEY_LEFT_CTRL, KEY_LEFT_SHIFT, KEY_LEFT_ALT};

struct KeyDef { const char* label; uint8_t code; };

static const KeyDef KEY_DEFS[] = {
    {"A",'A'},{"B",'B'},{"C",'C'},{"D",'D'},{"E",'E'},
    {"F",'F'},{"G",'G'},{"H",'H'},{"I",'I'},{"J",'J'},
    {"K",'K'},{"L",'L'},{"M",'M'},{"N",'N'},{"O",'O'},
    {"P",'P'},{"Q",'Q'},{"R",'R'},{"S",'S'},{"T",'T'},
    {"U",'U'},{"V",'V'},{"W",'W'},{"X",'X'},{"Y",'Y'},{"Z",'Z'},
    {"0",'0'},{"1",'1'},{"2",'2'},{"3",'3'},{"4",'4'},
    {"5",'5'},{"6",'6'},{"7",'7'},{"8",'8'},{"9",'9'},
    {"Enter",KEY_RETURN},{"Tab",KEY_TAB},{"Esc",KEY_ESC},
    {"Bksp",KEY_BACKSPACE},{"Spc",(uint8_t)' '},{"Del",KEY_DELETE},
    {"F1",KEY_F1},{"F2",KEY_F2},{"F3",KEY_F3},{"F4",KEY_F4},
    {"F5",KEY_F5},{"F6",KEY_F6},{"F7",KEY_F7},{"F8",KEY_F8},
    {"F9",KEY_F9},{"F10",KEY_F10},{"F11",KEY_F11},{"F12",KEY_F12},
};

static int find_mod(uint8_t code) {
    for (size_t i = 0; i < sizeof(MOD_VALS); i++) if (MOD_VALS[i] == code) return i;
    return 0;
}

static int find_key(uint8_t code) {
    for (size_t i = 0; i < sizeof(KEY_DEFS)/sizeof(KEY_DEFS[0]); i++) if (KEY_DEFS[i].code == code) return i;
    return 0;
}

static String opts_mod(int selected) {
    String s;
    for (size_t i = 0; i < sizeof(MOD_VALS); i++) {
        s += "<option value=\"" + String(MOD_VALS[i]) + "\"";
        if ((int)i == selected) s += " selected";
        s += ">" + String(MOD_LABELS[i]) + "</option>";
    }
    return s;
}

static String opts_key(int selected) {
    String s;
    size_t n = sizeof(KEY_DEFS)/sizeof(KEY_DEFS[0]);
    for (size_t i = 0; i < n; i++) {
        s += "<option value=\"" + String(KEY_DEFS[i].code) + "\"";
        if ((int)i == selected) s += " selected";
        s += ">" + String(KEY_DEFS[i].label) + "</option>";
    }
    return s;
}

static String build_page() {
    String page;
    page += "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">"
        "<meta name=\"viewport\" content=\"width=device-width\">"
        "<title>MacroPad</title>"
        "<style>"
        "body{font-family:sans-serif;background:#1a1a2e;color:#eee;padding:16px;max-width:500px;margin:0 auto}"
        "h1{color:#fff;font-size:18px;margin:0 0 4px}"
        "p{color:#888;font-size:13px;margin:0 0 12px}"
        "table{width:100%;border-collapse:collapse}"
        "th{background:#0f3460;padding:6px;text-align:left;font-size:11px;color:#999}"
        "td{padding:5px;border-top:1px solid #1a1a3e;font-size:13px}"
        "select{width:100%;padding:3px;border:1px solid #333;border-radius:3px;background:#111;color:#eee;font-size:12px}"
        ".pin{color:#666;font-size:11px}"
        ".btn{padding:8px 24px;border:none;border-radius:4px;cursor:pointer;margin-top:12px;background:#e94560;color:#fff;font-size:13px}"
        "</style></head><body>"
        "<h1>MacroPad</h1><p>Configure switches</p>"
        "<form method=\"POST\" action=\"/save\"><table>"
        "<tr><th>#</th><th>Pin</th><th>Mod</th><th>Key</th></tr>";

    for (size_t i = 0; i < NUM_SWITCHES; i++) {
        page += "<tr><td>" + String(i) + "</td>";
        page += "<td class=\"pin\">GP" + String(SWITCH_PINS[i]) + "</td>";
        page += "<td><select name=\"m" + String(i) + "\">" + opts_mod(find_mod(g_keymap[i].modifier)) + "</select></td>";
        page += "<td><select name=\"k" + String(i) + "\">" + opts_key(find_key(g_keymap[i].key_code)) + "</select></td></tr>";
    }

    page += "</table><input type=\"submit\" value=\"Save\" class=\"btn\"></form></body></html>";
    return page;
}

static void handle_root() {
    server.send(200, "text/html", build_page());
}

static void handle_save() {
    for (size_t i = 0; i < NUM_SWITCHES; i++) {
        String ma = server.arg("m" + String(i));
        String ka = server.arg("k" + String(i));
        if (ma.length() && ka.length()) {
            g_keymap[i].modifier = (uint8_t)ma.toInt();
            g_keymap[i].key_code = (uint8_t)ka.toInt();
        }
    }
    save_to_nvs();

    String page = "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">"
        "<meta name=\"viewport\" content=\"width=device-width\">"
        "<title>Saved</title>"
        "<style>body{font-family:sans-serif;background:#1a1a2e;color:#eee;padding:40px;text-align:center}"
        ".ok{color:#95d5b2;font-size:18px;margin-bottom:20px}"
        "a{color:#e94560}</style></head><body>"
        "<div class=\"ok\">Saved</div><a href=\"/\">Back</a></body></html>";
    server.send(200, "text/html", page);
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

    server.on("/", handle_root);
    server.on("/save", HTTP_POST, handle_save);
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
