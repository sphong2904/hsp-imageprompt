"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Label, Popover, Tooltip } from "@heroui/react";
import type { FieldHelpKey } from "@/lib/optionHelp";
import { FIELD_HELP } from "@/lib/optionHelp";

type FieldLabelWithHelpProps = {
  htmlFor?: string;
  label: string;
  helpKey: FieldHelpKey;
};

function HelpIcon() {
  return (
    <svg
      aria-hidden
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export function FieldLabelWithHelp({
  htmlFor,
  label,
  helpKey,
}: FieldLabelWithHelpProps) {
  const { summary, detail } = FIELD_HELP[helpKey];
  const helpButtonLabel = `${label} 설명`;
  
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isOpen) {
      timeoutRef.current = setTimeout(() => {
        setIsOpen(false);
      }, 5000);
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isOpen]);

  return (
    <div className="flex items-center gap-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium text-foreground/80">
        {label}
      </Label>
      <Tooltip delay={300}>
        <Tooltip.Trigger>
          <span className="inline-flex">
            <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
              <Popover.Trigger>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  isIconOnly
                  aria-label={helpButtonLabel}
                  className="min-w-7 size-7 rounded-full text-muted-foreground hover:text-foreground"
                >
                  <HelpIcon />
                </Button>
              </Popover.Trigger>
              <Popover.Content
                placement="top"
                className="max-w-sm backdrop-blur-md"
              >
                <Popover.Dialog className="p-4">
                  <Popover.Heading className="text-sm font-semibold mb-2">
                    {label}
                  </Popover.Heading>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {detail}
                  </p>
                </Popover.Dialog>
              </Popover.Content>
            </Popover>
          </span>
        </Tooltip.Trigger>
        <Tooltip.Content className="max-w-xs text-sm" showArrow>
          {summary}
        </Tooltip.Content>
      </Tooltip>
    </div>
  );
}
