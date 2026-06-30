import React, { useState } from "react";

export default function StarRating({ value = 0, onChange, readonly = false }) {
  const [hover, setHover] = useState(0);
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="stars" title={`${value}/5`}>
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          className={`star ${(hover || value) >= s ? "filled" : ""} ${readonly ? "readonly" : ""}`}
          onMouseEnter={() => !readonly && setHover(s)}
          onMouseLeave={() => !readonly && setHover(0)}
          onClick={() => !readonly && onChange && onChange(s === value ? 0 : s)}
          aria-label={`Ocena ${s}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
