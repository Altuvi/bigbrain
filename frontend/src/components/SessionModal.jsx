// Modal component when admin starts game in Dashboard page
function SessionModal({ sessionId, onClose }) {
  const playURL = `${window.location.origin}/play/${sessionId}`;
  
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(playURL);
      alert("Link copied to clipboard!");
    } catch (error) {
      alert(error);
    }
  };
  
  return (
    <div className="modal modal-open">
      <div className="modal-box">
        <h3 className="font-bold text-lg">Game Session Started!</h3>
        <p className="py-2">Session ID: <code className="font-mono">{sessionId}</code></p>
        <p className="text-sm text-gray-500 mb-4">Share this link with players to join:</p>
        <div className="flex items-center gap-2 mb-4">
          <input
            type="text"
            value={playURL}
            readOnly
            className="input input-bordered w-full"
          />
          <button className="btn btn-outline btn-sm" onClick={handleCopy}>Copy Link</button>
        </div>
        <div className="modal-action">
          <button className="btn btn-primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
  
export default SessionModal;
  