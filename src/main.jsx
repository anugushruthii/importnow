import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ImportNow3D from "./ImportNow3D.jsx";
import { polyfillCountryFlagEmojis } from "country-flag-emoji-polyfill";
polyfillCountryFlagEmojis();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ImportNow3D />
  </StrictMode>
);
