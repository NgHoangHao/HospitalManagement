import React from "react";
import { Room } from "@/features/admin/types/room";
import { RoomCard } from "./RoomCard";

interface RoomGridProps {
  rooms: Room[];
  onSelectRoom: (room: Room) => void;
}

export function RoomGrid({ rooms, onSelectRoom }: RoomGridProps) {
  if (rooms.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground bg-card rounded-2xl border border-border">
        No rooms match your filters.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {rooms.map((room) => (
        <RoomCard key={room.roomId} room={room} onClick={onSelectRoom} />
      ))}
    </div>
  );
}
