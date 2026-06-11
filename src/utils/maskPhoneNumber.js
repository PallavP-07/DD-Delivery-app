export const maskPhone = (phone: string) => {
  if (phone.length <= 6) return phone;
  return phone.slice(-4).padStart(phone.length, 'X');
};