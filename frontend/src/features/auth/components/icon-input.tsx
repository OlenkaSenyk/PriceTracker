import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type IconInputProps = React.ComponentProps<typeof Input> & {
  icon: React.ReactNode;
};

export function IconInput({ icon, className, ...props }: IconInputProps) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground [&>svg]:size-4">
        {icon}
      </span>
      <Input className={cn('pl-8', className)} {...props} />
    </div>
  );
}
