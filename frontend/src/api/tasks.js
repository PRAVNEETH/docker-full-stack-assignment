import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api/tasks";

export async function getTasks() {
  const response = await axios.get(API_URL);
  return response.data;
}

export async function createTask(task) {
  const response = await axios.post(API_URL, task);
  return response.data;
}

export async function updateTask(taskId, task) {
  const response = await axios.put(
    `${API_URL}/${taskId}`,
    task
  );

  return response.data;
}

export async function deleteTask(taskId) {
  await axios.delete(`${API_URL}/${taskId}`);
}