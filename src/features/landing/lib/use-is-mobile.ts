import { useEffect, useState } from "react";

// Mobile detection hook for things that can't be done via CSS alone
export function useIsMobile(max = 768) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const update = () => setM(window.innerWidth <= max);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [max]);
  return m;
}
