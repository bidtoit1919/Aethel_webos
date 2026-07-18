import React from "react";

export default function GlassPanel({
  as: Tag = "div",
  className = "",
  inner = false,
  children,
  ...rest
}) {
  return (
    <Tag
      className={`${
        inner
          ? "bg-black/40 border border-white/10 backdrop-blur-md"
          : "bg-white/[0.04] border border-white/10 backdrop-blur-xl"
      } rounded-2xl ring-soft ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
