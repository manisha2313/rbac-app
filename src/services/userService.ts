import api from "../services/api";
import type {
  User,
  CreateUserPayload,
  CreateUserResponse,
  UpdateUserPayload,
  DeleteUserResponse,
} from "../types/user";

export const getUser = async (
  id: number | string,
  signal?: AbortSignal,
): Promise<User> => {
  const response = await api.get(`api/users/${id}`, { signal });
  return response.data.user;
};

export const createUser = async (
  payload: CreateUserPayload,
): Promise<CreateUserResponse> => {
  const response = await api.post<CreateUserResponse>("/api/users", payload);

  return response.data;
};

export const updateUser = async (
  id: number,
  payload: UpdateUserPayload,
): Promise<User> => {
  const response = await api.put(`/api/users/${id}`, payload);
  return response.data.user;
};

export const deleteUser = async (
  id: number
): Promise<DeleteUserResponse> => {
  const response = await api.delete<DeleteUserResponse>(
    `/api/users/${id}`
  );

  return response.data;
};