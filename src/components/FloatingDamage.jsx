import React, { useEffect, useState } from "react";

export function FloatingDamage({ damage, position = "center", key }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible || damage === 0) return null;

  const positionClass = position === "enemy" ? "floating-damage--enemy" : "floating-damage--player";
  const damageClass = damage > 10 ? "floating-damage--critical" : "floating-damage--normal";

  return (
    <div
      key={key}
      className={`floating-damage ${positionClass} ${damageClass}`}
    >
      {damage > 0 ? `-${damage}` : "PARRY!"}
    </div>
  );
}
