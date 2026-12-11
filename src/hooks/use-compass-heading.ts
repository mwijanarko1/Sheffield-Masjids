import { useEffect, useState } from "react";

type CompassEvent = DeviceOrientationEvent & { webkitCompassHeading?: number };
type PermissionedOrientation = { requestPermission?: () => Promise<"granted" | "denied"> };

function orientationApi(): PermissionedOrientation | undefined {
  // SAFETY: requestPermission is an iOS-only static that the DOM types do not declare.
  return (window as unknown as { DeviceOrientationEvent?: PermissionedOrientation }).DeviceOrientationEvent;
}

/**
 * Degrees from north that the device is facing. Stays null on devices without a
 * compass. iOS only allows it after a tap, through `requestPermission`.
 */
export function useCompassHeading(enabled: boolean) {
  const [heading, setHeading] = useState<number | null>(null);
  const [granted, setGranted] = useState(false);
  const [needsPermission, setNeedsPermission] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setHeading(null);
      setNeedsPermission(false);
      return;
    }
    // Desktop browsers can expose requestPermission too, but have no compass to offer.
    if (orientationApi()?.requestPermission && window.matchMedia("(pointer: coarse)").matches && !granted) {
      setNeedsPermission(true);
      return;
    }
    setNeedsPermission(false);

    const onOrientation = (event: Event) => {
      const { webkitCompassHeading, absolute, alpha } = event as CompassEvent;
      if (typeof webkitCompassHeading === "number") setHeading(Math.round(webkitCompassHeading));
      else if (absolute && alpha !== null) setHeading(Math.round(360 - alpha) % 360);
    };
    window.addEventListener("deviceorientationabsolute", onOrientation);
    window.addEventListener("deviceorientation", onOrientation);
    return () => {
      window.removeEventListener("deviceorientationabsolute", onOrientation);
      window.removeEventListener("deviceorientation", onOrientation);
    };
  }, [enabled, granted]);

  const requestPermission = async () => {
    try {
      if ((await orientationApi()?.requestPermission?.()) === "granted") setGranted(true);
    } catch {
      // Declined or unsupported: the home screen simply has no pointer.
    }
  };

  return { heading, needsPermission, requestPermission };
}
