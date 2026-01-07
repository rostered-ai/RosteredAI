interface InfoCardProps {
  title: string;
  icon: string;
}

export function InfoCard({ title, icon }: InfoCardProps) {
  return (
    <div className="flex w-64 items-center justify-between rounded-xl border border-[#F3F3F3] bg-card p-4 font-dm font-medium shadow-sm">
      <h2 className="truncate">{title}</h2>
      <img src={icon} alt="icon" className="h-12 w-auto object-contain" />
    </div>
  );
}
