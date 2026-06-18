import { cn } from "@/lib/utils/cn";
import { formatTagsForInput } from "@/lib/utils/tags";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type TagInputProps = {
  id: string;
  name?: string;
  defaultValue?: string[];
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
};

export function TagInput({
  id,
  name = "tags",
  defaultValue,
  value,
  onChange,
  error,
}: TagInputProps) {
  const inputProps =
    value !== undefined
      ? { value, onChange: (event: React.ChangeEvent<HTMLInputElement>) => onChange?.(event.target.value) }
      : { defaultValue: formatTagsForInput(defaultValue ?? []) };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Tags</Label>
      <Input
        id={id}
        name={name}
        type="text"
        placeholder="react, typescript, nextjs"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : `${id}-hint`}
        {...inputProps}
      />
      <p id={`${id}-hint`} className="text-xs text-zinc-500">
        Comma-separated. Lowercase letters, numbers, and hyphens only.
      </p>
      {error ? (
        <p id={`${id}-error`} className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type TagBadgesProps = {
  tags: string[];
  onTagClick?: (tag: string) => void;
  selectedTags?: string[];
  className?: string;
};

export function TagBadges({
  tags,
  onTagClick,
  selectedTags = [],
  className,
}: TagBadgesProps) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {tags.map((tag) => {
        const isSelected = selectedTags.includes(tag);
        const isInteractive = Boolean(onTagClick);

        return (
          <li key={tag}>
            {isInteractive ? (
              <button
                type="button"
                onClick={() => onTagClick?.(tag)}
                aria-pressed={isSelected}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2",
                  isSelected
                    ? "bg-zinc-900 text-white"
                    : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
                )}
              >
                {tag}
              </button>
            ) : (
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                {tag}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
