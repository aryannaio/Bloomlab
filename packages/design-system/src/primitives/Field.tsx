import {
  createContext,
  useContext,
  useId,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';

import { IconAlert } from '../icons';
import { cx } from '../utils/cx';
import styles from './Field.module.css';

interface FieldContextValue {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
  required: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

type ControlProps<Element extends 'input' | 'textarea' | 'select'> =
  ComponentPropsWithRef<Element> & {
    /** The caller provides a native wrapping label or an accessible name. */
    standalone?: boolean;
  };
function useField(standalone = false) {
  const value = useContext(FieldContext);
  if (standalone) return null;
  if (!value) throw new Error('Input, Select and Textarea must be used inside <Field>');
  return value;
}

export interface FieldProps {
  label: string;
  /** Helper text shown under the control and read as its description. */
  hint?: string;
  /** Validation message; sets `aria-invalid` and is read as part of the description. */
  error?: string;
  required?: boolean;
  /** Override the generated id (useful for tests or external labels). */
  id?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Accessible form field: label, control, hint and error are wired with ids so assistive
 * technology reads them together (A11Y-003). Put exactly one Input/Select/Textarea inside.
 */
export function Field({
  label,
  hint,
  error,
  required = false,
  id,
  className,
  children,
}: FieldProps) {
  const generatedId = useId();
  const controlId = id ?? `field-${generatedId}`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cx(styles.field, className)}>
      <label className={styles.label} htmlFor={controlId}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            (required)
          </span>
        )}
      </label>
      <FieldContext.Provider
        value={{ id: controlId, describedBy, invalid: Boolean(error), required }}
      >
        {children}
      </FieldContext.Provider>
      {error && (
        <p className={styles.error} id={errorId} role="alert">
          <IconAlert size={16} className={styles.errorIcon} />
          <span>{error}</span>
        </p>
      )}
      {hint && (
        <p className={styles.hint} id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}

function controlProps(field: FieldContextValue | null) {
  if (!field) return {};
  return {
    id: field.id,
    'aria-describedby': field.describedBy,
    'aria-invalid': field.invalid || undefined,
    'aria-required': field.required || undefined,
    required: field.required || undefined,
  };
}

export function Input({ standalone, className, ...rest }: ControlProps<'input'>) {
  const field = useField(standalone);
  return <input className={cx(styles.control, className)} {...controlProps(field)} {...rest} />;
}

export function Textarea({ standalone, className, ...rest }: ControlProps<'textarea'>) {
  const field = useField(standalone);
  return <textarea className={cx(styles.control, className)} {...controlProps(field)} {...rest} />;
}

export function Select({ standalone, className, children, ...rest }: ControlProps<'select'>) {
  const field = useField(standalone);
  return (
    <select className={cx(styles.control, className)} {...controlProps(field)} {...rest}>
      {children}
    </select>
  );
}
