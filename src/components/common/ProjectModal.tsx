import type { ComponentPropsWithRef } from 'react';

export default function Modal({ className = '', ...props }: ComponentPropsWithRef<'dialog'>) {
  return <dialog {...props} className={`modal-grid ${className}`} />;
}
