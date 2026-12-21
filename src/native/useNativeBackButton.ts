import { useEffect, useRef } from 'react';
import { registerNativeBackButton } from './nativeBridge';

export function useNativeBackButton(onBack: () => boolean): void {
  const handlerRef = useRef(onBack);

  useEffect(() => {
    handlerRef.current = onBack;
  }, [onBack]);

  useEffect(
    () => registerNativeBackButton(() => handlerRef.current()),
    [],
  );
}
