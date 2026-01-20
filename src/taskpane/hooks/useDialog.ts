import { useState, useCallback } from "react";
import type { DialogMessage } from "../types";

/* global Office */

interface UseDialogReturn {
  isOpen: boolean;
  openDetailDialog: (resultId: string) => void;
  openFullResponseDialog: (content: string) => void;
  closeDialog: () => void;
  sendToDialog: (data: DialogMessage) => void;
}

export function useDialog(
  onMessage?: (message: DialogMessage) => void
): UseDialogReturn {
  const [dialogInstance, setDialogInstance] = useState<Office.Dialog | null>(
    null
  );
  const [isOpen, setIsOpen] = useState(false);

  const handleDialogMessage = useCallback(
    (arg: { message: string; origin: string | undefined } | { error: number }) => {
      if ('error' in arg) {
        console.error('Dialog error:', arg.error);
        return;
      }

      try {
        const message = JSON.parse(arg.message) as DialogMessage;
        onMessage?.(message);

        // Handle built-in actions
        if (message.action === "CLOSE") {
          dialogInstance?.close();
          setDialogInstance(null);
          setIsOpen(false);
        }
      } catch (err) {
        console.error("Failed to parse dialog message:", err);
      }
    },
    [dialogInstance, onMessage]
  );

  const handleDialogEvent = useCallback(() => {
    // Dialog was closed by user
    setDialogInstance(null);
    setIsOpen(false);
  }, []);

  const openDialog = useCallback(
    (dialogUrl: string, options?: { height?: number; width?: number }) => {
      const dialogOptions = {
        height: options?.height ?? 70,
        width: options?.width ?? 60,
        displayInIframe: false,
      };

      Office.context.ui.displayDialogAsync(
        dialogUrl,
        dialogOptions,
        (asyncResult) => {
          if (asyncResult.status === Office.AsyncResultStatus.Failed) {
            console.error("Dialog failed:", asyncResult.error.message);
            return;
          }

          const dialog = asyncResult.value;
          setDialogInstance(dialog);
          setIsOpen(true);

          // Listen for messages from dialog
          dialog.addEventHandler(
            Office.EventType.DialogMessageReceived,
            handleDialogMessage
          );

          // Listen for dialog close event
          dialog.addEventHandler(
            Office.EventType.DialogEventReceived,
            handleDialogEvent
          );
        }
      );
    },
    [handleDialogMessage, handleDialogEvent]
  );

  // Legacy: Open detail dialog for search results
  const openDetailDialog = useCallback(
    (resultId: string) => {
      const dialogUrl = `${window.location.origin}/dialog.html?id=${encodeURIComponent(resultId)}`;
      openDialog(dialogUrl, { height: 60, width: 50 });
    },
    [openDialog]
  );

  // New: Open full response dialog for chat messages
  const openFullResponseDialog = useCallback(
    (content: string) => {
      // Base64 encode content to handle special characters in URL
      const encodedContent = btoa(content);
      const dialogUrl = `${window.location.origin}/dialog.html?type=full-response&content=${encodeURIComponent(encodedContent)}`;
      openDialog(dialogUrl, { height: 80, width: 70 });
    },
    [openDialog]
  );

  const closeDialog = useCallback(() => {
    dialogInstance?.close();
    setDialogInstance(null);
    setIsOpen(false);
  }, [dialogInstance]);

  const sendToDialog = useCallback(
    (data: DialogMessage) => {
      if (dialogInstance) {
        dialogInstance.messageChild(JSON.stringify(data));
      }
    },
    [dialogInstance]
  );

  return {
    isOpen,
    openDetailDialog,
    openFullResponseDialog,
    closeDialog,
    sendToDialog,
  };
}
