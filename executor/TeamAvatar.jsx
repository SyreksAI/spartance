import { useState } from "react";
import { webUrl } from "./data.js";

export default function TeamAvatar({ name, photo }) {
  const [failedPhoto, setFailedPhoto] = useState(null);
  const url = /^data:image\/(png|jpeg|webp);base64,/.test(photo ?? "") ? photo : webUrl(photo);
  const initials = name.trim().split(/\s+/).slice(0, 2)
    .map((part) => part.replace(/^[«"“]+/, "").slice(0, 1)).join("").toUpperCase();

  return (
    <div className="executor-avatar" aria-hidden="true">
      {url && url !== failedPhoto ? <img src={url} alt="" onError={() => setFailedPhoto(url)} /> : initials}
    </div>
  );
}
