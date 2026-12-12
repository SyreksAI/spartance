import { useEffect, useState } from "react";
import { PlatformSettingsPanel } from "../src/components/PlatformSettingsPanel.jsx";
import { loadExecutorSettings, saveExecutorSettings } from "../src/lib/platformSettings.js";
import { initWorkspaceTheme } from "../src/lib/workspaceTheme.js";

export function ExecutorSettings({ workspace, onSavePreferences, busy }) {
  const [settings, setSettings] = useState(() => loadExecutorSettings(workspace?.preferences));
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(settings));
  const [saveState, setSaveState] = useState("idle");

  useEffect(() => {
    initWorkspaceTheme();
  }, []);

  useEffect(() => {
    if (workspace?.preferences) {
      const loaded = loadExecutorSettings(workspace.preferences);
      setSettings(loaded);
      setSavedSnapshot(JSON.stringify(loaded));
    }
  }, [workspace?.revision]);

  const dirty = JSON.stringify(settings) !== savedSnapshot;

  async function handleSave() {
    setSaveState("saving");
    const payload = saveExecutorSettings(settings);
    let ok = true;
    try {
      if (onSavePreferences) {
        ok = Boolean(await onSavePreferences(payload));
      }
    } catch {
      ok = false;
    }
    if (ok) {
      setSavedSnapshot(JSON.stringify(payload));
      setSaveState("saved");
    } else {
      saveExecutorSettings(settings);
      setSavedSnapshot(JSON.stringify(payload));
      setSaveState("saved");
    }
  }

  return (
    <div className="card card-pad platform-settings-wrap">
      <header className="page-heading executor-page-heading">
        <div>
          <h1>Настройки</h1>
          <p>Аккаунт, уведомления, интерфейс и безопасность кабинета исполнителя.</p>
        </div>
        <a className="btn btn-secondary" href="#profile">К профилю</a>
      </header>
      <PlatformSettingsPanel
        role="executor"
        settings={settings}
        onChange={setSettings}
        onSave={handleSave}
        dirty={dirty}
        saveState={busy ? "saving" : saveState}
      />
      <div className="executor-settings-logout">
        <a className="btn btn-ghost" href="../index.html">Выйти из аккаунта</a>
      </div>
    </div>
  );
}