import { useContext } from 'react';
import { ToastContext } from '../context/ToastContextValue';

export default function useToast() {
  return useContext(ToastContext);
}
