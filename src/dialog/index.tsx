import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import FullResponseDialog from "./components/FullResponseDialog";
import DialogDetail from "./components/DialogDetail";
import "../taskpane/styles/globals.css";

/* global Office */

Office.onReady((info) => {
  if (info.host === Office.HostType.Excel) {
    const container = document.getElementById("root");
    if (container) {
      const root = createRoot(container);

      // Determine which dialog to render based on URL params
      const urlParams = new URLSearchParams(window.location.search);
      const dialogType = urlParams.get('type');

      root.render(
        <StrictMode>
          {dialogType === 'full-response' ? (
            <FullResponseDialog />
          ) : (
            <DialogDetail />
          )}
        </StrictMode>
      );
    }
  }
});
