// Answer field for QuestionEditor page
function AnswerField({
  index,
  answer,
  isCorrect,
  type,
  onChange,
  onToggleCorrect,
  onRemove,
  disableRemove,
}) {
  const inputType = type === "Multiple-choice" ? "checkbox" : "radio";

  return (
    <div className="flex items-center gap-2 mb-2">
      <input
        type="text"
        className="input input-bordered flex-1"
        placeholder={`Answer ${index + 1}`}
        value={answer}
        onChange={(e) => onChange(index, e.target.value)}
      />
      <input
        type={inputType}
        name={`correctAnswer-${type}-${index}`} // dynamic name for scoped radios
        className="checkbox"
        checked={isCorrect}
        onChange={() => onToggleCorrect(answer)}
      />
      {!disableRemove && (
        <button
          className="btn btn-xs btn-error"
          onClick={() => onRemove(index)}
        >
          ✕
        </button>
      )}
    </div>
  );
}

export default AnswerField;
