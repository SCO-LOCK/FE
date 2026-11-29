import EditableItem from './EditableItem';

interface EditableListProps<Id extends string> {
  items: readonly { id: Id; label: string; value: string }[];
  onChange: (id: Id, value: string) => void;
}

export default function EditableList<Id extends string>({ items, onChange }: EditableListProps<Id>) {
  return (
    <ul aria-label="제작 기준" className="divide-y divide-border-neutral-subtle">
      {items.map(({ id, label, value }) => (
        <li key={id} className="grid min-w-0 gap-x-(--grid-page-gutter) gap-y-(--gap-xsmall) py-(--padding-medium) md:grid-cols-6">
          <span className="self-start type-body-medium text-fg-neutral-secondary">{label}</span>
          <div className="min-w-0 md:col-span-5">
            <EditableItem label={label} value={value} onChange={(nextValue) => onChange(id, nextValue)} />
          </div>
        </li>
      ))}
    </ul>
  );
}
