import React, { useEffect, useRef, useState } from "react";

/** Aparición al hacer scroll: fundido + subida corta, una sola vez. */
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`l4-reveal${shown ? " is-in" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--l4-delay": `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}