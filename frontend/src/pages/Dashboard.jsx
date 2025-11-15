// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import api from "../api/api";
import Header from "../components/Header";
import TaskItem from "../components/TaskItem";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState({
    purpose: "",
    time: "",
    description: "",
    isImportant: false,
  });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTaskId, setCurrentTaskId] = useState(null);
  const [error, setError] = useState("");

  // Helper to format Date object to input[type="datetime-local"] string
  const formatDateForInput = (dateString) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/tasks?page=${page}&search=${search}`);
      setTasks(res.data.tasks);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      setError("Failed to fetch tasks.");
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [page, search]); // Re-fetch on page/search change

  const handleInputChange = (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (isEditing) {
        await api.put(`/tasks/${currentTaskId}`, formData);
      } else {
        await api.post("/tasks", formData);
      }

      // Reset form and editing state
      setFormData({
        purpose: "",
        time: "",
        description: "",
        isImportant: false,
      });
      setIsEditing(false);
      setCurrentTaskId(null);
      // Go to page 1 to see the new/updated task
      setPage(1);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.msg || "Operation failed.");
      console.error(err);
    }
  };

  const handleEdit = (task) => {
    // Set form data with the task details
    setFormData({
      purpose: task.purpose,
      time: formatDateForInput(task.time), // Format date for input
      description: task.description,
      isImportant: task.isImportant,
    });
    setIsEditing(true);
    setCurrentTaskId(task._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        await api.delete(`/tasks/${id}`);
        fetchTasks();
      } catch (err) {
        setError("Failed to delete task.");
        console.error(err);
      }
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1); // Reset to first page on new search
  };

  return (
    <div className="dashboard-container">
      <Header />

      <h2>{isEditing ? "Edit Task" : "Add New Task"}</h2>
      <form className="task-form" onSubmit={handleTaskSubmit}>
        <label htmlFor="purpose">Task Name/Purpose</label>
        <input
          type="text"
          id="purpose"
          name="purpose"
          value={formData.purpose}
          onChange={handleInputChange}
          required
        />

        <label htmlFor="time">Time (Date & Time)</label>
        <input
          type="datetime-local"
          id="time"
          name="time"
          value={formData.time}
          onChange={handleInputChange}
          required
        />

        <label htmlFor="description">Description (Optional)</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <input
            type="checkbox"
            id="isImportant"
            name="isImportant"
            checked={formData.isImportant}
            onChange={handleInputChange}
          />
          <label htmlFor="isImportant" style={{ marginBottom: 0 }}>
            Is Important
          </label>
        </div>

        <button type="submit">{isEditing ? "Update Task" : "Add Task"}</button>
        {isEditing && (
          <button
            type="button"
            onClick={() => {
              setIsEditing(false);
              setCurrentTaskId(null);
              setFormData({
                purpose: "",
                time: "",
                description: "",
                isImportant: false,
              });
            }}
            style={{ backgroundColor: "#6c757d" }}
          >
            Cancel Edit
          </button>
        )}
      </form>
      {error && <p className="error">{error}</p>}

      <hr style={{ margin: "30px 0" }} />

      <h2>My Tasks</h2>
      <input
        type="text"
        placeholder="Search tasks by name..."
        value={search}
        onChange={handleSearchChange}
        className="search-input"
      />

      <div className="task-list">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))
        ) : (
          <p>No tasks found.</p>
        )}
      </div>

      <div className="pagination-controls">
        <button
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 1}
        >
          Previous
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => handlePageChange(page + 1)}
          disabled={page === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
