const getSettingKey = (userId) => {
  return `thinkboard:settings:${userId}`;
};

const defaultSettings = {
  defaultNotesView: "all",
  theme: "system",
};

const validThemes = ["light", "dark", "system"];

export const getUserSettings = (userId) => {
  if (!userId) {
    return { ...defaultSettings };
  }

  try {
    const storedSettings = localStorage.getItem(getSettingKey(userId));

    if (!storedSettings) {
      return { ...defaultSettings };
    }

    const parsedSettings = JSON.parse(storedSettings);

    return {
      defaultNotesView:
        parsedSettings.defaultNotesView === "favorites" ? "favorites" : "all",

      theme: validThemes.includes(parsedSettings.theme)
        ? parsedSettings.theme
        : "system",
    };
  } catch {
    return { ...defaultSettings };
  }
};

export const saveUserSettings = (userId, newSettings) => {
  if (!userId) return false;

  try {
    const currentSettings = getUserSettings(userId);

    const updatedSettings = {
      ...currentSettings,
      ...newSettings,
    };

    if (!validThemes.includes(updatedSettings.theme)) {
      updatedSettings.theme = "system";
    }

    if (!["all", "favorites"].includes(updatedSettings.defaultNotesView)) {
      updatedSettings.defaultNotesView = "all";
    }

    localStorage.setItem(
      getSettingKey(userId),
      JSON.stringify(updatedSettings),
    );

    return true;
  } catch {
    return false;
  }
};
