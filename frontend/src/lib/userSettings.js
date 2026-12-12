const getSettingKey = (userId) => {
  return `thinkboard:settings:${userId}`;
};

export const getUserSettings = (userId) => {
  const defaultSettings = {
    defaultNotesView: "all",
  };

  if (!userId) {
    return defaultSettings;
  }

  try {
    const storedSettings = localStorage.getItem(getSettingKey(userId));

    if (!storedSettings) {
      return defaultSettings;
    }

    const parsedSettings = JSON.parse(storedSettings);

    return {
      defaultNotesView:
        parsedSettings.defaultNotesView === "favorites" ? "favorites" : "all",
    };
  } catch {
    return defaultSettings;
  }
};

export const saveUserSettings = (userId, newSettings) => {
  if (!userId) return;

  try {
    const currentSettings = getUserSettings(userId);

    const updatedSettings = {
      ...currentSettings,
      ...newSettings,
    };

    localStorage.setItem(
      getSettingKey(userId),
      JSON.stringify(updatedSettings),
    );

    return true;
  } catch {
    return false;
  }
};
