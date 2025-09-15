import { useRef } from "react";

export function OtpInput({
  length = 4,
  value,
  onChange,
}: {
  length?: number;
  value: string[];
  onChange: (val: string[]) => void;
}) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const val = e.target.value.replace(/[^0-9]/g, ""); // only digits
    if (!val) return;

    const newValue = [...value];
    newValue[idx] = val.charAt(val.length - 1);
    onChange(newValue);

    // move to next input
    if (idx < length - 1 && val) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === "Backspace" && !value[idx] && idx > 0) {
      const newValue = [...value];
      newValue[idx - 1] = "";
      onChange(newValue);
      inputsRef.current[idx - 1]?.focus();
    }
  };

  return (
    <div className="flex justify-center gap-3 my-4">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          type="text"
          maxLength={1}
          placeholder="0"
          value={value[i] || ""}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          className="w-16 h-16 text-2xl text-center border border-gray-400 rounded outline-none focus:border-blue-500 focus-visible:!outline-none focus-visible:!shadow-none focus:ring-2 focus:ring-blue-300"
        />
      ))}
    </div>
  );
}
