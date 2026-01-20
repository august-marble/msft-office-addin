/* global Office */

Office.onReady(() => {
  // Commands are ready
});

/**
 * Shows the task pane.
 * @param event - The event object from Office
 */
function showTaskpane(event: Office.AddinCommands.Event) {
  Office.addin.showAsTaskpane();
  event.completed();
}

// Register the function with Office
Office.actions.associate("showTaskpane", showTaskpane);
