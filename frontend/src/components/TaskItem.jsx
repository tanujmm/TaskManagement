import React from "react";

const formatTime = (time) => {
  return new Date(time).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const TaskItem = ({ task, onEdit, onDelete }) => {
  return (
    <div className={`task-item ${task.isImportant ? "important" : ""}`}>
      <div className="task-details">
        <h3>
          {task.purpose} {task.isImportant && " (🌟 Important)"}
        </h3>
        <p>
          <strong>Time:</strong> {formatTime(task.time)}
        </p>
        {task.description && (
          <p>
            <strong>Description:</strong> {task.description}
          </p>
        )}
      </div>
      <div className="task-actions">
        <button className="edit-btn" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button className="delete-btn" onClick={() => onDelete(task._id)}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskItem;
