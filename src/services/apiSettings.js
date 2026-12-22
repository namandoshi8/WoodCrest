// Settings now use the MongoDB API. Legacy Supabase version:
// src/services/supabase-legacy/apiSettings.js
import { apiFetch } from "./apiClient";

export async function getSettings() {
  try {
    return await apiFetch("/settings");
  } catch (err) {
    console.error(err);
    throw new Error("Settings could not be loaded");
  }
}

// We expect a newSetting object that looks like {setting: newValue}
export async function updateSetting(newSetting) {
  try {
    return await apiFetch("/settings", { method: "PATCH", body: newSetting });
  } catch (err) {
    console.error(err);
    throw new Error("Settings could not be updated");
  }
}
