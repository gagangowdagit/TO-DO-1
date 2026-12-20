import axios from "axios";

const API_URL = "http://localhost:8080/api";

const todoFormData = (todo, file, removeAttachment = false) => {
  const formData = new FormData();
  formData.append(
    "todo",
    new Blob([JSON.stringify(todo)], { type: "application/json" }),
  );
  if (file) formData.append("file", file);
  if (removeAttachment) formData.append("removeAttachment", "true");
  return formData;
};

export const getAllSections = () => axios.get(`${API_URL}/sections`);

export const createSection = (name) =>
  axios.post(`${API_URL}/sections`, { name });

export const renameSection = (id, name) =>
  axios.put(`${API_URL}/sections/${id}`, { name });

export const deleteSection = (id) => axios.delete(`${API_URL}/sections/${id}`);

export const getAllLinks = () => axios.get(`${API_URL}/links`);

export const createLink = (link) => axios.post(`${API_URL}/links`, link);

export const updateLink = (id, link) => axios.put(`${API_URL}/links/${id}`, link);

export const deleteLink = (id) => axios.delete(`${API_URL}/links/${id}`);

export const getAllTodos = () => axios.get(`${API_URL}/todos`);

export const createTodo = (todo, file) =>
  axios.post(`${API_URL}/todos`, todoFormData(todo, file));

export const updateTodo = (id, todo, file, removeAttachment = false) =>
  axios.put(
    `${API_URL}/todos/${id}`,
    todoFormData(todo, file, removeAttachment),
  );

export const deleteTodo = (id) => axios.delete(`${API_URL}/todos/${id}`);

export const getAttachmentUrl = (id) => `${API_URL}/files/${id}`;
