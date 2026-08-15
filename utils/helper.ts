import bcrypt from "bcryptjs";

export const PICSUM_PHOTO_PREFIX = "https://fastly.picsum.photos/id";
export const PICSUM_PHOTO_PLACEHOLDER =
  "https://fastly.picsum.photos/id/1/5000/3333.jpg?hmac=Asv2DU3rA_5D1xSe22xZK47WEAN0wjWeFOhzd13ujW4";

export function isValidPicsumPhotoUrl(url: string) {
  return url.startsWith(PICSUM_PHOTO_PREFIX);
}

export function saltAndHashPassword(password: string) {
  const saltRounds = 10;
  const salt = bcrypt.genSaltSync(saltRounds);
  const hash = bcrypt.hashSync(password, salt);
  return hash;
}