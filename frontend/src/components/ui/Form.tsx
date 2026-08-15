import * as React from "react";
import { useFormContext, type FieldPath, type PathValue } from "react-hook-form";

export function Form({ children, ...props }: React.FormHTMLAttributes<HTMLFormElement>) {
  return <form {...props}>{children}</form>;
}

interface FormFieldProps<TName extends string> {
  name: TName;
  children: React.ReactNode;
}

export function FormField<TName extends string>({ children }: FormFieldProps<TName>) {
  return <div className="space-y-2">{children}</div>;
}

interface FormItemProps {
  children: React.ReactNode;
}

export function FormItem({ children }: FormItemProps) {
  return <div className="space-y-2">{children}</div>;
}

interface FormLabelProps {
  htmlFor?: string;
  children: React.ReactNode;
}

export function FormLabel({ htmlFor, children }: FormLabelProps) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-foreground">
      {children}
    </label>
  );
}

interface FormControlProps {
  children: React.ReactNode;
}

export function FormControl({ children }: FormControlProps) {
  return <div>{children}</div>;
}

interface FormMessageProps {
  children: React.ReactNode;
}

export function FormMessage({ children }: FormMessageProps) {
  return <p className="text-sm text-destructive">{children}</p>;
}

export function useFormField<TFormValues extends Record<string, any>, TName extends FieldPath<TFormValues>>(name: TName) {
  const form = useFormContext<TFormValues>();
  const error = form.formState.errors[name]?.message;
  return {
    field: {
      name,
      ref: form.register(name).ref,
      onChange: form.register(name).onChange,
      onBlur: form.register(name).onBlur,
      value: form.getValues(name) as PathValue<TFormValues, TName>,
    },
    error,
  };
}
