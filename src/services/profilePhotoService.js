import apiClient from "./api";

export async function loadProfilePhoto(userId) {
  const response = await apiClient.get(`/users/${userId}/photo`, {
    responseType: "blob",
  });

  return URL.createObjectURL(response.data);
}

export function releaseProfilePhoto(url) {
  if (typeof url === "string" && url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
}
