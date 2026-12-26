import { useId } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

import { useTheme } from "@/context/ThemeContext";

const OPTIONS = [
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "system", label: "Match system theme", Icon: Monitor },
  { value: "dark", label: "Dark theme", Icon: Moon },
];

export default function ThemeToggle({ className = "" }) {
  const { preference, chooseTheme } = useTheme();
  const name = useId();

  return (
    <fieldset className={`inline-flex rounded-lg border bg-surface p-0.5 ${className}`}>
      <legend className="sr-only">Colour theme</legend>
      {OPTIONS.map(({ value, label, Icon }) => (
        <label
          key={value}
          title={label}
          className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-md text-muted transition-colors hover:text-ink has-[:checked]:bg-surface-2 has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
        >
          <input
            type="radio"
            name={name}
            value={value}
            checked={preference === value}
            onChange={() => chooseTheme(value)}
            className="absolute inset-0 cursor-pointer appearance-none"
          />
          <Icon className="h-4 w-4" aria-hidden />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
