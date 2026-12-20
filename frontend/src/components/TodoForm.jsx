import { useState } from "react";

const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "in-progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

function TodoForm({ sectionId, onAdd }) {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("pending");
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!subject.trim()) return;

    const form = event.currentTarget;
    setIsSubmitting(true);
    try {
      const added = await onAdd(
        {
          sectionId,
          subject: subject.trim(),
          description: description.trim(),
          status,
        },
        file,
      );

      if (added) {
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
      </div>

      <button className="primary-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Add todo"}
      </button>
    </form>
  );
}

export default TodoForm;
