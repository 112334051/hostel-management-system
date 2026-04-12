import React, { useEffect, useState } from "react";
import axios from "axios";

const StudentRoom = () => {
  const [room, setRoom] = useState(null);

  useEffect(() => {
    fetchRoom();
  }, []);

  const fetchRoom = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      const res = await axios.get(
        `http://localhost:5000/api/room/my/${user.id}`
      );

      setRoom(res.data);

    } catch (err) {
      console.error(err);
      alert("No room assigned");
    }
  };

  return (
    <div className="container mt-5 text-center">
      <h3>My Room</h3>

      {room ? (
        <div className="card p-4 shadow mt-3">
          <h2>Room {room.roomNumber}</h2>
          <p>Status: {room.status}</p>
        </div>
      ) : (
        <p>No room assigned</p>
      )}
    </div>
  );
};

export default StudentRoom;