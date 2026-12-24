import { useEffect, useState } from 'react';
import { detectDevice, type Device } from '@/lib/device';

// 'ios' on the server and on the first render, so search engines and the
// first paint get the App Store link; the visitor's own device after.
export function useDevice(): Device {
  const [device, setDevice] = useState<Device>('ios');
  useEffect(() => {
    setDevice(detectDevice(navigator.userAgent, navigator.maxTouchPoints));
  }, []);
  return device;
}
