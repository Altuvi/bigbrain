import axios from "axios";
import { BACKEND_PORT } from "../../backend.config.json";

export const getSessionInfo = async (sessionId, token) => {
  try {
    const response = await axios.get(
      `http://localhost:${BACKEND_PORT}/admin/session/${sessionId}/status`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.results;
  } catch (error) {
    console.error(
      "Error fetching session info:",
      error.response?.data?.error || error.message
    );
    throw error;
  }
};
