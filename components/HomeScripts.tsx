"use client";

import { useEffect } from "react";

const FILES = ["project-art.js", "music-art.js", "demos.js", "last-sorter-art.js", "app.js"];

// Starts the plain scripts of the home page, in order, once per page load.
export default function HomeScripts() {
  useEffect(() => {
    const w = window as Window & { __home?: boolean };
    if (document.querySelector("script[data-home]")) {
      // Back on the home page without a full load: its scripts need a fresh start.
      if (!w.__home) return;
      window.location.reload();
      return;
    }
    for (const file of FILES) {
      const s = document.createElement("script");
      s.src = `/home/${file}`;
      s.async = false;
      s.dataset.home = "1";
      if (file === "app.js") s.onload = () => { w.__home = true; };
      document.body.append(s);
    }
  }, []);
  return null;
}
