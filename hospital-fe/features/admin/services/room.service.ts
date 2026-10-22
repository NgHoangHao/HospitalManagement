import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  RoomResponse,
  CreateRoomRequest,
  UpdateRoomRequest,
} from "@/features/admin/types/room";

/**
 * Room endpoints — /api/v1/rooms (baseURL already includes /api/v1).
 * Mirrors HospitalBE RoomController.
 */
export const roomService = {
  /** GET /api/v1/rooms/get-all */
  getAllRooms: async (): Promise<RoomResponse[]> => {
    const response = await api.get<ApiResponse<RoomResponse[]>>(
      "/rooms/get-all"
    );
    return response.data.data ?? [];
  },

  /** GET /api/v1/rooms/:id */
  getRoomById: async (roomId: string): Promise<RoomResponse> => {
    const response = await api.get<ApiResponse<RoomResponse>>(
      `/rooms/${roomId}`
    );
    return response.data.data;
  },

  /** POST /api/v1/rooms */
  createRoom: async (data: CreateRoomRequest): Promise<RoomResponse> => {
    const response = await api.post<ApiResponse<RoomResponse>>(
      "/rooms",
      data
    );
    return response.data.data;
  },

  /** PUT /api/v1/rooms/:id */
  updateRoom: async (
    roomId: string,
    data: UpdateRoomRequest
  ): Promise<RoomResponse> => {
    const response = await api.put<ApiResponse<RoomResponse>>(
      `/rooms/${roomId}`,
      data
    );
    return response.data.data;
  },

  /** DELETE /api/v1/rooms/:id */
  deleteRoom: async (roomId: string): Promise<void> => {
    await api.delete<ApiResponse<null>>(`/rooms/${roomId}`);
  },
};
