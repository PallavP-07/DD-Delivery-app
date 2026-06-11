import React from "react";
import { ToastUI } from "./toastUi";

export const toastConfig = {
  success: (props) =>
    React.createElement(ToastUI, { ...props, type: "success" }),
  error: (props) => React.createElement(ToastUI, { ...props, type: "error" }),
  info: (props) => React.createElement(ToastUI, { ...props, type: "info" }),
};
