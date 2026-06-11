import { useState } from "react";

export const useField = (initialValue = "") => {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState(null);

  return {
    value,
    error,
    setValue,
    setError,

    validate(validator) {
      const err = validator(value);
      setError(err);
      return !err;
    },

    reset() {
      setValue("");
      setError(null);
    },
  };
};
