import { useEffect, useState } from "react";
import api from "./api";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("TODO");

  const [editingTaskId, setEditingTaskId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // -----------------------------------------
  // GET ALL TASKS
  // -----------------------------------------

  async function loadTasks() {
    try {
      setError("");

      const response = await api.get("/api/tasks");

      setTasks(response.data);
    } catch (err) {
      console.error(err);
      setError("Unable to load tasks.");
    }
  }

  // -----------------------------------------
  // LOAD TASKS WHEN COMPONENT STARTS
  // -----------------------------------------

  useEffect(() => {
    loadTasks();
  }, []);

  // -----------------------------------------
  // CREATE / UPDATE TASK
  // -----------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // -----------------------------------------
      // UPDATE EXISTING TASK
      // -----------------------------------------

      if (editingTaskId !== null) {
        await api.put(`/api/tasks/${editingTaskId}`, {
          title,
          description,
          status,
        });
      }

      // -----------------------------------------
      // CREATE NEW TASK
      // -----------------------------------------

      else {
        await api.post("/api/tasks", {
          title,
          description,
          status,
        });
      }

      // Clear form
      resetForm();

      // Reload tasks
      await loadTasks();
    } catch (err) {
      console.error(err);

      if (editingTaskId !== null) {
        setError("Unable to update task.");
      } else {
        setError("Unable to create task.");
      }
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------------------
  // START EDITING TASK
  // -----------------------------------------

  function handleEdit(task) {
    setEditingTaskId(task.id);

    setTitle(task.title);
    setDescription(task.description || "");
    setStatus(task.status);

    setError("");

    // Scroll to the form
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // -----------------------------------------
  // CANCEL EDIT
  // -----------------------------------------

  function handleCancelEdit() {
    resetForm();
  }

  // -----------------------------------------
  // RESET FORM
  // -----------------------------------------

  function resetForm() {
    setTitle("");
    setDescription("");
    setStatus("TODO");

    setEditingTaskId(null);
    setError("");
  }

  // -----------------------------------------
  // DELETE TASK
  // -----------------------------------------

  async function handleDelete(taskId) {
    try {
      setError("");

      await api.delete(`/api/tasks/${taskId}`);

      await loadTasks();
    } catch (err) {
      console.error(err);
      setError("Unable to delete task.");
    }
  }

  return (
    <div className="app">

      {/* ----------------------------------- */}
      {/* HEADER */}
      {/* ----------------------------------- */}

      <header>
        <h1>Task Management</h1>
        <p>React + FastAPI + MySQL + Docker</p>
      </header>


      {/* ----------------------------------- */}
      {/* CREATE / EDIT TASK FORM */}
      {/* ----------------------------------- */}

      <section className="card">

        <h2>
          {editingTaskId !== null
            ? "Edit Task"
            : "Create Task"}
        </h2>

        <form onSubmit={handleSubmit}>

          {/* TITLE */}

          <label>
            Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            placeholder="Enter task title"
          />


          {/* DESCRIPTION */}

          <label>
            Description
          </label>

          <textarea
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            placeholder="Enter task description"
          />


          {/* STATUS */}

          <label>
            Status
          </label>

          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
          >
            <option value="TODO">
              TODO
            </option>

            <option value="IN_PROGRESS">
              IN_PROGRESS
            </option>

            <option value="DONE">
              DONE
            </option>
          </select>


          {/* SUBMIT BUTTON */}

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? editingTaskId !== null
                ? "Updating..."
                : "Creating..."
              : editingTaskId !== null
                ? "Update Task"
                : "Create Task"}
          </button>


          {/* CANCEL BUTTON */}

          {editingTaskId !== null && (
            <button
              type="button"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
          )}

        </form>

      </section>


      {/* ----------------------------------- */}
      {/* ERROR */}
      {/* ----------------------------------- */}

      {error && (
        <div className="error">
          {error}
        </div>
      )}


      {/* ----------------------------------- */}
      {/* TASK LIST */}
      {/* ----------------------------------- */}

      <section>

        <h2>Tasks</h2>

        {tasks.length === 0 ? (

          <p>
            No tasks found.
          </p>

        ) : (

          <div className="task-list">

            {tasks.map((task) => (

              <div
                className="task-card"
                key={task.id}
              >

                <h3>
                  {task.title}
                </h3>

                <p>
                  {task.description}
                </p>

                <p>
                  <strong>
                    Status:
                  </strong>{" "}
                  {task.status}
                </p>


                {/* TASK ACTIONS */}

                <div className="task-actions">

                  <button
                    type="button"
                    onClick={() =>
                      handleEdit(task)
                    }
                  >
                    Edit
                  </button>


                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(task.id)
                    }
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}

export default App;