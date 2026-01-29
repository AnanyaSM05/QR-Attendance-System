import { io } from "socket.io-client";

// Connect to backend
const socket = io("http://localhost:4000");

export default socket;

