import { Input } from "./Input";

export function ColorPicker(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <Input type="color" className="h-11 rounded-lg p-0" {...props} />;
}
