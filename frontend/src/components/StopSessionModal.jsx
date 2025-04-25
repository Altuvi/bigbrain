// Modoal component when admin stops game in Dashboard page
function StopSessionModal({ sessionId, onClose, onStopAndView, onStopOnly }) {
  return (
    <dialog id="stop-session-modal" className="modal modal-open">
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4">Stop Game Session</h3>
        <p>Would you like to view the results after stopping the game?</p>
        <div className="modal-action">
          <form method="dialog" className="flex gap-2 flex-wrap">
            <button
              type="button"
              className="btn"
              onClick={onClose}
            >
                Cancel
            </button>
            <button
              type="button"
              className="btn btn-error"
              onClick={() => onStopAndView(sessionId)}
            >
                Stop & View Results
            </button>
            <button
              type="button"
              className="btn btn-warning"
              onClick={() => onStopOnly(sessionId)}
            >
                Stop Without Viewing
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
}
  
export default StopSessionModal;