interface Props {
  current: number;
  total: number;
}

export function ProgressIndicator({ current, total }: Props) {
  return (
    <div className="w-full mb-6">
      <p className="text-sm text-accent/70 text-center mb-2">
        Etapa {current} de {total}
      </p>
      <div className="flex gap-2">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < current ? "bg-primary" : "bg-secondary"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
