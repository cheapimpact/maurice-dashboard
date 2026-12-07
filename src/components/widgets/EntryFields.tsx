import { Checkbox, SelectField, TextField } from "@/components/ui";

/** Declarative form schema: one list of fields drives the inputs and the parsing. */
export type Field =
  | {
      name: string;
      label: string;
      type: "text" | "date" | "number" | "url";
      required?: boolean;
      step?: string;
      min?: number;
      supportingText?: string;
    }
  | { name: string; label: string; type: "select"; options: readonly string[] }
  | { name: string; label: string; type: "checkbox" };

export type FieldValue = string | number | boolean;

type EntryFieldsProps = {
  fields: readonly Field[];
  defaults?: Partial<Record<string, FieldValue | null | undefined>>;
};

export function EntryFields({ fields, defaults = {} }: EntryFieldsProps) {
  return fields.map((field) => {
    const initial = defaults[field.name] ?? undefined;
    switch (field.type) {
      case "checkbox":
        return <Checkbox key={field.name} name={field.name} label={field.label} defaultChecked={initial === true} />;
      case "select":
        return (
          <SelectField
            key={field.name}
            name={field.name}
            label={field.label}
            options={field.options}
            defaultValue={initial === undefined ? undefined : String(initial)}
          />
        );
      default: {
        const { type, required, step, min, supportingText } = field;
        return (
          <TextField
            key={field.name}
            name={field.name}
            label={field.label}
            type={type}
            required={required}
            step={step}
            min={min}
            inputMode={type === "number" ? "decimal" : undefined}
            supportingText={supportingText}
            defaultValue={initial === undefined ? undefined : String(initial)}
          />
        );
      }
    }
  });
}

/** FormData → plain record typed by the schema (numbers parsed, checkboxes as booleans). */
export function readEntry<T>(data: FormData, fields: readonly Field[]): T {
  const entry: Record<string, FieldValue> = {};
  for (const field of fields) {
    const raw = data.get(field.name);
    if (field.type === "checkbox") entry[field.name] = raw === "on";
    else if (field.type === "number") entry[field.name] = Number(String(raw).replace(",", "."));
    else entry[field.name] = String(raw ?? "").trim();
  }
  return entry as T;
}
