"use client";

import { ListBox, ListBoxItem, Select } from "@heroui/react";
import { FieldLabelWithHelp } from "@/components/FieldLabelWithHelp";
import type { FieldHelpKey } from "@/lib/optionHelp";

type OptionSelectProps<T extends string> = {
  id: string;
  label: string;
  helpKey: FieldHelpKey;
  value: T;
  options: { value: T; label: string; description?: string }[];
  onChange: (value: T) => void;
  isDisabled?: boolean;
};

export function OptionSelect<T extends string>({
  id,
  label,
  helpKey,
  value,
  options,
  onChange,
  isDisabled,
}: OptionSelectProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <FieldLabelWithHelp htmlFor={id} label={label} helpKey={helpKey} />
      <Select
        id={id}
        selectedKey={value}
        onSelectionChange={(key) => {
          if (key != null) onChange(String(key) as T);
        }}
        isDisabled={isDisabled}
        fullWidth
        variant="secondary"
      >
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {options.map((opt) => (
              <ListBoxItem
                key={opt.value}
                id={opt.value}
                textValue={opt.description ? `${opt.label} ${opt.description}` : opt.label}
              >
                <div className="flex flex-col gap-0.5 py-0.5">
                  <span>{opt.label}</span>
                  {opt.description && (
                    <span className="text-xs text-muted-foreground font-normal leading-snug">
                      {opt.description}
                    </span>
                  )}
                </div>
              </ListBoxItem>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}
