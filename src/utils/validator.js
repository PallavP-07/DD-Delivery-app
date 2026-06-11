/* ===========================
   Indian & Common Regex
=========================== */
const REGEX = {
  mobile: /^[6-9]\d{9}$/,
  name: /^[a-zA-Z ]+$/,
  email: /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
  passwordStrong:
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+{};:,<.>]).{8,}$/,
  countryCode: /^\d{1,3}$/,
  pan: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
  aadhaar: /^\d{12}$/,
  gst: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
  drivingLicense: /^[A-Z]{2}[0-9]{2}(19|20)[0-9]{2}[0-9]{7}$/,
  voterId: /^[A-Z]{3}[0-9]{7}$/,
  ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/,
  vehicleNumber: /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,2}[0-9]{4}$/,
  dateISO: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
};

export const FILE_TYPES = {
  document: ["pdf", "csv"],
  image: ["png", "jpg", "jpeg", "svg"],
  audio: ["mp3", "wav", "m4a", "aac"],
  video: ["mp4", "mov", "mkv", "webm"],
};

const getFileExtension = (fileName: string = "") =>
  fileName.split(".").pop()?.toLowerCase() || "";

/* ===========================
   Validators
=========================== */
export const Validators = {
  required(value: string, label = "Field") {
    if (!value?.trim()) return `${label} is required`;
    return null;
  },

  mobile(value: string) {
    if (!value) return "Mobile number is required";

    if (value.length !== 10) return "Mobile number must be exactly 10 digits";

    if (!REGEX.mobile.test(value))
      return "Enter a valid Indian mobile number start with 9,8,7,6";

    return null;
  },
  mpin(value: string) {
    if (!value) return "MPIN is required";
    if (value.length !== 4) return "MPIN must be 4 digits";
    return null;
  },

  name(value: string, label = "Name") {
    if (!value) return `${label} is required`;
    if (!REGEX.name.test(value)) return `${label} must contain only alphabets`;
    return null;
  },

  email(value: string) {
    if (!value) return "Email is required";
    if (!REGEX.email.test(value)) return "Invalid email address";
    return null;
  },

  password(value: string) {
    if (!value) return "Password is required";
    if (!REGEX.password.test(value))
      return "Min 8 chars with uppercase, lowercase & number";
    return null;
  },

  strongPassword(value: string) {
    if (!value) return "Password is required";
    if (!REGEX.passwordStrong.test(value))
      return "Password must include upper, lower, number & symbol";
    return null;
  },
  number(value: string, label = "Number") {
    if (!value) return `${label} is required`;

    const num = Number(value);
    if (Number.isNaN(num)) return `${label} must be a valid number`;

    return null;
  },

  positiveNumber(value: string, label = "Value") {
    if (!value) return `${label} is required`;

    const num = Number(value);
    if (Number.isNaN(num)) return `${label} must be a valid number`;
    if (num <= 0) return `${label} must be greater than 0`;

    return null;
  },

  price(value: string) {
    if (!value) return "Price is required";

    const num = Number(value);
    if (Number.isNaN(num)) return "Price must be a valid number";
    if (num <= 0) return "Price must be greater than 0";

    return null;
  },

  salePrice(price: string, sale: string) {
    if (!sale) return null;

    const priceNum = Number(price);
    const saleNum = Number(sale);

    if (Number.isNaN(saleNum)) return "Sale price must be a valid number";
    if (saleNum <= 0) return "Sale price must be greater than 0";
    if (saleNum >= priceNum) return "Sale price must be less than price";

    return null;
  },

  confirmPassword(password: string, confirm: string) {
    if (!confirm) return "Confirm password is required";
    if (password !== confirm) return "Passwords do not match";
    return null;
  },

  dob(date?: Date) {
    if (!date) return "Date of birth is required";

    const today = new Date();
    const age =
      today.getFullYear() -
      date.getFullYear() -
      (today < new Date(today.getFullYear(), date.getMonth(), date.getDate())
        ? 1
        : 0);

    if (age < 18) return "Age must be at least 18 years";
    return null;
  },

  date(value: string) {
    if (!value) return "Date is required";
    if (!REGEX.dateISO.test(value)) return "Invalid date format (YYYY-MM-DD)";
    return null;
  },

  /* ===========================
     Indian Document Validators
  =========================== */

  pan(value: string) {
    if (!value) return "PAN number is required";
    if (!REGEX.pan.test(value)) return "Enter a valid PAN number";
    return null;
  },

  aadhaar(value: string) {
    if (!value) return "Aadhaar number is required";
    if (!REGEX.aadhaar.test(value))
      return "Enter a valid 12-digit Aadhaar number";
    return null;
  },

  gst(value: string) {
    if (!value) return "GST number is required";

    const gst = value.toUpperCase().trim();

    if (gst.length !== 15) return "GST number must be exactly 15 characters";

    if (!/^\d{2}/.test(gst))
      return "First 2 characters must be digits (state code)";

    if (!/^[A-Z]{5}\d{4}[A-Z]/.test(gst.slice(2, 12)))
      return "Invalid PAN format (AAAAA9999A)";

    if (!/[1-9A-Z]/.test(gst[12])) return "13th character must be 1–9 or A–Z";

    if (gst[13] !== "Z") return "14th character must be 'Z'";

    if (!/[0-9A-Z]/.test(gst[14])) return "Last character must be alphanumeric";

    return null;
  },

  voterId(value: string) {
    if (!value) return "Voter ID is required";
    if (!REGEX.voterId.test(value)) return "Enter a valid Voter ID";
    return null;
  },

  drivingLicense(value: string) {
    if (!value) return "Driving license number is required";
    if (!REGEX.drivingLicense.test(value))
      return "Enter a valid driving license number";
    return null;
  },

  ifsc(value: string) {
    if (!value) return "IFSC code is required";
    if (!REGEX.ifsc.test(value)) return "Enter a valid IFSC code";
    return null;
  },

  accountNumber(value: string) {
    if (!value) return "Account number is required";
    if (value.length < 9) return "Enter a valid account number";
    return null;
  },

  confirmAccountNumber(acc: string, confirm: string) {
    if (!confirm) return "Confirm account number is required";
    if (acc !== confirm) return "Account numbers do not match";
    return null;
  },

  vehicleNumber(value: string) {
    if (!value) return "Vehicle number is required";
    if (!REGEX.vehicleNumber.test(value)) return "Enter a valid vehicle number";
    return null;
  },

  passengers(value: string, label = "Passengers") {
    if (!value) return `${label} is required`;
    const num = Number(value);
    if (Number.isNaN(num)) return "Invalid number";
    if (num > 10) return `Max ${label} limit is 10`;
    return null;
  },
};

/* ===========================
   File Validators
=========================== */

export const FileValidators = {
  document(fileName?: string) {
    if (!fileName) return "Document is required";

    const ext = getFileExtension(fileName);
    if (!FILE_TYPES.document.includes(ext))
      return "Only PDF or CSV files are allowed";

    return null;
  },

  image(fileName?: string) {
    if (!fileName) return "Image is required";

    const ext = getFileExtension(fileName);
    if (!FILE_TYPES.image.includes(ext))
      return "Only PNG, JPG, JPEG or SVG images are allowed";

    return null;
  },

  audio(fileName?: string) {
    if (!fileName) return "Audio file is required";

    const ext = getFileExtension(fileName);
    if (!FILE_TYPES.audio.includes(ext))
      return "Only MP3, WAV, M4A or AAC files are allowed";

    return null;
  },

  video(fileName?: string) {
    if (!fileName) return "Video file is required";

    const ext = getFileExtension(fileName);
    if (!FILE_TYPES.video.includes(ext))
      return "Only MP4, MOV, MKV or WEBM videos are allowed";

    return null;
  },

  voiceRecording(fileName?: string) {
    if (!fileName) return "Voice recording is required";

    const ext = getFileExtension(fileName);
    if (!["m4a", "aac", "wav"].includes(ext))
      return "Invalid voice recording format";

    return null;
  },
};
