import { create } from "zustand";

const APP_DEFS = {
  terminal: { title: "Terminal", defaultWidth: 720, defaultHeight: 480 },
  files: { title: "Files", defaultWidth: 800, defaultHeight: 500 },
  browser: { title: "Web Browser", defaultWidth: 900, defaultHeight: 600 },
  editor: { title: "Text Editor", defaultWidth: 700, defaultHeight: 500 },
  calculator: { title: "Calculator", defaultWidth: 340, defaultHeight: 500 },
  notes: { title: "Notes", defaultWidth: 650, defaultHeight: 450 },
  settings: { title: "Settings", defaultWidth: 780, defaultHeight: 550 },
  software: { title: "Software", defaultWidth: 800, defaultHeight: 560 },
  imageviewer: { title: "Image Viewer", defaultWidth: 700, defaultHeight: 520 },
  monitor: { title: "System Monitor", defaultWidth: 700, defaultHeight: 500 },
  clock: { title: "Clock", defaultWidth: 380, defaultHeight: 420 },
};

const useDesktopStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,

  windows: {},
  activeWindowId: null,
  nextZIndex: 10,

  currentWorkspace: 0,
  workspaceCount: 4,

  notifications: [],

  wallpaper:
    "https://images.unsplash.com/photo-1771793079119-741d01efc71a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNTl8MHwxfHNlYXJjaHwyfHxhYnN0cmFjdCUyMGVtZXJhbGQlMjBncmVlbiUyMGRpZ2l0YWwlMjB3YXZlcyUyMGRhcmslMjB3YWxscGFwZXIlMjA0a3xlbnwwfHx8fDE3NzIxNDQ5NDV8MA&ixlib=rb-4.1.0&q=85",

  login: (user, token) => set({ user, token, isAuthenticated: true }),

  logout: () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      windows: {},
      activeWindowId: null,
    });
  },

  openWindow: (appId, props) => {
    const { windows, nextZIndex, currentWorkspace } = get();
    const app = APP_DEFS[appId];
    if (!app) return;
    const id = `${appId}-${Date.now()}`;
    const offset = (Object.keys(windows).length % 8) * 30;
    set({
      windows: {
        ...windows,
        [id]: {
          id,
          appId,
          title: app.title,
          x: 80 + offset,
          y: 50 + offset,
          width: app.defaultWidth,
          height: app.defaultHeight,
          zIndex: nextZIndex,
          minimized: false,
          maximized: false,
          workspace: currentWorkspace,
          isClosing: false,
          props: props || {},
        },
      },
      activeWindowId: id,
      nextZIndex: nextZIndex + 1,
    });
    return id;
  },

  closeWindow: (id) => {
    const { windows, activeWindowId } = get();
    if (!windows[id]) return;
    set({
      windows: {
        ...windows,
        [id]: { ...windows[id], isClosing: true },
      },
    });
    setTimeout(() => {
      const { windows: cur } = get();
      const next = { ...cur };
      delete next[id];
      set({
        windows: next,
        activeWindowId: activeWindowId === id ? null : get().activeWindowId,
      });
    }, 180);
  },

  minimizeWindow: (id) => {
    const { windows } = get();
    set({
      windows: { ...windows, [id]: { ...windows[id], minimized: true } },
    });
  },

  maximizeWindow: (id) => {
    const { windows } = get();
    const w = windows[id];
    set({
      windows: { ...windows, [id]: { ...w, maximized: !w.maximized } },
    });
  },

  focusWindow: (id) => {
    const { windows, nextZIndex } = get();
    if (!windows[id]) return;
    const updates = { zIndex: nextZIndex };
    if (windows[id].minimized) updates.minimized = false;
    set({
      windows: { ...windows, [id]: { ...windows[id], ...updates } },
      activeWindowId: id,
      nextZIndex: nextZIndex + 1,
    });
  },

  updateWindow: (id, updates) => {
    const { windows } = get();
    if (!windows[id]) return;
    set({
      windows: { ...windows, [id]: { ...windows[id], ...updates } },
    });
  },

  switchWorkspace: (index) => set({ currentWorkspace: index }),

  setWallpaper: (url) => {
    localStorage.setItem("debian_wallpaper", url);
    set({ wallpaper: url });
  },

  addNotification: (message) => {
    const id = Date.now();
    set({ notifications: [...get().notifications, { id, message }] });
    setTimeout(() => {
      set({
        notifications: get().notifications.filter((n) => n.id !== id),
      });
    }, 3500);
  },
}));

export default useDesktopStore;
