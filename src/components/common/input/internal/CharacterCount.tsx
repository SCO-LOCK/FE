type CharacterCountProps = {
  id: string;
  count: number;
  maxLength: number;
};

export default function CharacterCount({ id, count, maxLength }: CharacterCountProps) {
  return (
    <span
      id={id}
      className={`pointer-events-none shrink-0 whitespace-nowrap text-right type-body-xsmall ${
        count > maxLength ? "text-fg-accent-negative" : "text-fg-neutral-tertiary"
      }`}
    >
      {count.toLocaleString("ko-KR")}/{maxLength.toLocaleString("ko-KR")}
    </span>
  );
}
