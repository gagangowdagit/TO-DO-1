import { useState } from "react";
import { getAttachmentUrl } from "../services/TodoService";

const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "in-progress", label: "In progress" },
  { value: "on-hold", label: "Hold" },
  { value: "completed", label: "Completed" },
];

function TodoForm({
  sectionId,
  sections = [],
  initialTodo,
  onAdd,
  onSave,
  onCancel,
}) {
  const isEditing = Boolean(initialTodo);
  const [todoSectionId, setTodoSectionId] = useState(
    initialTodo?.sectionId ?? sectionId,
  );
  const [subject, setSubject] = useState(initialTodo?.subject ?? "");
  const [description, setDescription] = useState(initialTodo?.description ?? "");
  const [status, setStatus] = useState(initialTodo?.status ?? "pending");
  const [file, setFile] = useState(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!subject.trim()) return;

    const form = event.currentTarget;
    setIsSubmitting(true);
    try {
      const todo = {
        ...(isEditing ? { id: initialTodo.id } : {}),
        sectionId: isEditing ? todoSectionId : sectionId,
        subject: subject.trim(),
        description: description.trim(),
        status,
      };
      const saved = isEditing
        ? await onSave(todo, file, removeAttachment)
        : await onAdd(todo, file);

      if (saved && !isEditing) {
        setSubject("");
        setDescription("");
        setStatus("pending");
        setFile(null);
        form.reset();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        {isEditing && (
          <label className="field">
            <span>Section</span>
            <select
              className="input-field"
              value={todoSectionId}
              onChange={(event) => setTodoSectionId(event.target.value)}
            >
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="field">
          <span>Subject</span>
          <input
            className="input-field"
            placeholder="What needs to get done?"
            required
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Status</span>
          <select
            className="input-field"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {STATUSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field field-wide">
          <span>Description</span>
          <textarea
            className="input-field description-input"
            placeholder="Add a few details..."
            rows="3"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <label className="field field-wide">
          <span>Attach a local file <span className="optional-label">Optional</span></span>
          <input
            className="file-input"
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          {file && <span className="selected-file">{file.name}</span>}
        </label>
        {isEditing && initialTodo.localFileName && (
          <div className="existing-attachment field-wide">
            {removeAttachment ? (
              <>
                <span>The current attachment will be removed.</span>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setRemoveAttachment(false)}
                >
                  Keep file
                </button>
              </>
            ) : (
              <>
                <a
                  href={getAttachmentUrl(initialTodo.attachmentId)}
                  download={initialTodo.localFileName}
                >
                  Current file: {initialTodo.localFileName}
                </a>
                <button
                  className="text-button remove-attachment"
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setRemoveAttachment(true);
                  }}
                >
                  Remove file
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="form-actions">
        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Add todo"}
        </button>
        {isEditing && (
          <button
            className="secondary-button"
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TodoForm;
