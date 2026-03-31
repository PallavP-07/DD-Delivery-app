import client from "./client";
import { getToken } from "../utils/storage";

const isFile = (value) => {
  return (
    value &&
    typeof value === "object" &&
    value.uri &&
    value.type &&
    value.name
  );
};

const buildFormData = (data) => {
  const formData = new FormData();

  Object.keys(data).forEach((key) => {
    const value = data[key];

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (isFile(item)) {
          formData.append(key, item);
        } else {
          formData.append(key, JSON.stringify(item));
        }
      });
    } else if (isFile(value)) {
      formData.append(key, value);
    } else if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, value);
    }
  });

  return formData;
};

const request = async ({
  method = "GET",
  url,
  data,
  params,
  headers = {},
}) => {
  try {
    const token = await getToken();

    let finalData = data;
    let isMultipart = false;

    // 🔥 AUTO detect if form data needed
    if (data && typeof data === "object") {
      const hasFile = Object.values(data).some(
        (val) =>
          isFile(val) ||
          (Array.isArray(val) && val.some(isFile))
      );

      if (hasFile) {
        finalData = buildFormData(data);
        isMultipart = true;
      }
    }

    const response = await client({
      method,
      url,
      params,
      data: finalData,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(isMultipart
          ? { "Content-Type": "multipart/form-data" }
          : { "Content-Type": "application/json" }),
        ...headers,
      },
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    const err = error?.response;

    return {
      success: false,
      message:
        err?.data?.message ||
        error.message ||
        "Something went wrong",
      status: err?.status,
      data: err?.data,
    };
  }
};

export const api = {
  get: (url, params, headers) =>
    request({ method: "GET", url, params, headers }),

  post: (url, data, headers) =>
    request({ method: "POST", url, data, headers }),

  put: (url, data, headers) =>
    request({ method: "PUT", url, data, headers }),

  delete: (url, params, headers) =>
    request({ method: "DELETE", url, params, headers }),
};