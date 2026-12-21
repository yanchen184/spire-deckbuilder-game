/** 美術檔都放在 public/art/<kind>/<id>.webp，用 BASE_URL 組出相對於部署根的網址。 */
export const artUrl = (kind, id) => `${import.meta.env.BASE_URL}art/${kind}/${id}.webp`;
